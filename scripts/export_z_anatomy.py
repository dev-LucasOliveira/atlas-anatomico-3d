import json
import os
import re
import traceback
import bpy
from mathutils import Vector

PROJECT_DIR = os.environ.get(
    "PROJECT_DIR",
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
)
SCRIPTS_DIR = os.path.join(PROJECT_DIR, "scripts")
MODELS_DIR = os.path.join(PROJECT_DIR, "public", "models")

LANDMARKS_JSON = os.path.join(SCRIPTS_DIR, "skeletal_landmarks_raw.json")
NERVOUS_RAW_GLB = os.path.join(MODELS_DIR, "nervous_raw.glb")
STATUS_JSON = os.path.join(SCRIPTS_DIR, "export_status.json")

LABEL_SUFFIX_RE = re.compile(r"\.(j|t|g|i|s|e)(\.\d+)?$", re.IGNORECASE)


def to_gltf(vec):
    """Converte coordenada world do Blender (Z-up) para glTF/Three.js (+Y-up)."""
    return [round(float(vec.x), 5), round(float(vec.z), 5), round(float(-vec.y), 5)]


def snapshot_lc_tree(lc, out_map):
    if lc is None or lc.collection is None:
        return
    out_map[lc.collection.name] = (lc.exclude, lc.hide_viewport)
    for child in lc.children:
        snapshot_lc_tree(child, out_map)


def enable_lc_tree(lc, target_names):
    if lc is None or lc.collection is None:
        return
    if lc.collection.name in target_names:
        if lc.exclude:
            lc.exclude = False
        lc.hide_viewport = False
        lc.collection.hide_viewport = False
        lc.collection.hide_select = False
    for child in lc.children:
        enable_lc_tree(child, target_names)


def restore_lc_tree(lc, saved_lc_map, saved_col_map):
    if lc is None or lc.collection is None:
        return
    for child in lc.children:
        restore_lc_tree(child, saved_lc_map, saved_col_map)
    cname = lc.collection.name
    if cname in saved_col_map:
        col_h_vp, col_h_sel = saved_col_map[cname]
        lc.collection.hide_viewport = col_h_vp
        lc.collection.hide_select = col_h_sel
    if cname in saved_lc_map:
        exc_val, h_vp = saved_lc_map[cname]
        lc.hide_viewport = h_vp
        if lc.exclude != exc_val:
            lc.exclude = exc_val


def find_collection(prefix, keyword):
    for col in bpy.data.collections:
        name_low = col.name.lower()
        if col.name.startswith(prefix) or keyword.lower() in name_low:
            return col
    return None


def extract_mesh_summary(obj):
    mw = obj.matrix_world
    verts = obj.data.vertices
    vcount = len(verts)
    if vcount == 0:
        return {"vcount": 0}

    if vcount <= 32:
        pts = [to_gltf(mw @ v.co) for v in verts]
        return {"vcount": vcount, "points": pts}

    # Para malhas maiores (ex.: áreas de inserção .s/.i), calcula centroide e vértice real na superfície
    step = max(1, vcount // 400)
    sampled_world = [mw @ verts[idx].co for idx in range(0, vcount, step)]
    cx = sum(p.x for p in sampled_world) / len(sampled_world)
    cy = sum(p.y for p in sampled_world) / len(sampled_world)
    cz = sum(p.z for p in sampled_world) / len(sampled_world)
    centroid_bl = Vector((cx, cy, cz))

    closest_pt = min(sampled_world, key=lambda p: (p - centroid_bl).length_squared)

    xs = [p.x for p in sampled_world]
    ys = [p.y for p in sampled_world]
    zs = [p.z for p in sampled_world]
    bmin = to_gltf(Vector((min(xs), max(ys), min(zs))))
    bmax = to_gltf(Vector((max(xs), min(ys), max(zs))))

    return {
        "vcount": vcount,
        "centroid": to_gltf(centroid_bl),
        "surface": to_gltf(closest_pt),
        "min": [min(bmin[0], bmax[0]), min(bmin[1], bmax[1]), min(bmin[2], bmax[2])],
        "max": [max(bmin[0], bmax[0]), max(bmin[1], bmax[1]), max(bmin[2], bmax[2])],
    }


def extract_curve_points(obj):
    mw = obj.matrix_world
    pts = []
    for spline in obj.data.splines:
        for bp in spline.bezier_points:
            pts.append(to_gltf(mw @ bp.co))
        for p in spline.points:
            pts.append(to_gltf(mw @ Vector((p.co.x, p.co.y, p.co.z))))
    return pts


def show_popup(message, title="Atlas Anatomico 3D", icon="INFO"):
    def draw(self, _context):
        for line in message.split("\n"):
            self.layout.label(text=line)

    try:
        bpy.context.window_manager.popup_menu(draw, title=title, icon=icon)
    except Exception:
        pass


def main():
    os.makedirs(SCRIPTS_DIR, exist_ok=True)
    os.makedirs(MODELS_DIR, exist_ok=True)

    status = {
        "ok": False,
        "top_collections": [c.name for c in bpy.context.scene.collection.children],
    }

    view_layer = bpy.context.view_layer
    saved_lc_map = {}
    snapshot_lc_tree(view_layer.layer_collection, saved_lc_map)
    saved_col_map = {
        col.name: (col.hide_viewport, col.hide_select) for col in bpy.data.collections
    }
    saved_obj_state = []

    try:
        if bpy.context.active_object and bpy.context.active_object.mode != "OBJECT":
            try:
                bpy.ops.object.mode_set(mode="OBJECT")
            except Exception:
                pass

        skeletal_col = find_collection("1:", "skeletal system")
        insertions_col = find_collection("2:", "muscular insertions")
        nervous_col = find_collection("7:", "nervous system")

        status["found_collections"] = {
            "skeletal": skeletal_col.name if skeletal_col else None,
            "insertions": insertions_col.name if insertions_col else None,
            "nervous": nervous_col.name if nervous_col else None,
        }

        # Habilita temporariamente as coleções relevantes para garantir matrix_world atualizado e seleção
        target_col_names = set()
        for root_col in (skeletal_col, insertions_col, nervous_col):
            if not root_col:
                continue
            target_col_names.add(root_col.name)
            for sub in root_col.children_recursive:
                target_col_names.add(sub.name)

        enable_lc_tree(view_layer.layer_collection, target_col_names)
        view_layer.update()

        # 1) Extrai ossos e acidentes anatômicos exatos (pula se já extraído)
        if os.path.exists(LANDMARKS_JSON) and os.path.getsize(LANDMARKS_JSON) > 10000:
            status["landmarks_cached"] = True
        else:
            bones_dump = {}
            landmarks_dump = []
            seen_objs = set()

            for source_tag, root_col in (("skeletal", skeletal_col), ("insertions", insertions_col)):
                if not root_col:
                    continue
                for obj in root_col.all_objects:
                    if obj is None or obj.name in seen_objs:
                        continue
                    seen_objs.add(obj.name)

                    is_label_like = bool(LABEL_SUFFIX_RE.search(obj.name)) or obj.type != "MESH"

                    if source_tag == "skeletal" and obj.type == "MESH" and not is_label_like:
                        corners = [to_gltf(obj.matrix_world @ Vector(c)) for c in obj.bound_box]
                        bones_dump[obj.name] = {
                            "origin": to_gltf(obj.matrix_world.translation),
                            "min": [
                                min(c[0] for c in corners),
                                min(c[1] for c in corners),
                                min(c[2] for c in corners),
                            ],
                            "max": [
                                max(c[0] for c in corners),
                                max(c[1] for c in corners),
                                max(c[2] for c in corners),
                            ],
                        }
                    else:
                        entry = {
                            "name": obj.name,
                            "src": source_tag,
                            "type": obj.type,
                            "parent": obj.parent.name if obj.parent else None,
                            "cols": [c.name for c in obj.users_collection if c is not None],
                            "origin": to_gltf(obj.matrix_world.translation),
                        }
                        if obj.type == "MESH" and obj.data:
                            entry["mesh"] = extract_mesh_summary(obj)
                        elif obj.type == "CURVE" and obj.data:
                            entry["points"] = extract_curve_points(obj)
                        elif obj.type == "FONT" and obj.data:
                            entry["text"] = obj.data.body.strip()
                        landmarks_dump.append(entry)

            with open(LANDMARKS_JSON, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "bones_count": len(bones_dump),
                        "landmarks_count": len(landmarks_dump),
                        "bones": bones_dump,
                        "items": landmarks_dump,
                    },
                    f,
                    ensure_ascii=False,
                )

            status["bones_count"] = len(bones_dump)
            status["landmarks_raw_count"] = len(landmarks_dump)

        # 2) Exporta 7: Nervous system & Sense organs (apenas malhas anatômicas 3D reais)
        nervous_selected = 0
        if nervous_col:
            for o in list(bpy.context.selected_objects):
                o.select_set(False)

            first_mesh = None
            for obj in nervous_col.all_objects:
                if obj is None or obj.type != "MESH":
                    continue
                if LABEL_SUFFIX_RE.search(obj.name):
                    continue
                col_names_low = " ".join(
                    c.name.lower() for c in obj.users_collection if c is not None
                )
                if "label" in col_names_low or "line" in col_names_low:
                    continue

                saved_obj_state.append(
                    (obj.name, obj.hide_get(), obj.hide_viewport, obj.hide_select)
                )
                obj.hide_viewport = False
                obj.hide_select = False
                obj.hide_set(False)
                obj.select_set(True)
                if obj.select_get():
                    nervous_selected += 1
                    if first_mesh is None:
                        first_mesh = obj

            if first_mesh is not None:
                view_layer.objects.active = first_mesh

            if nervous_selected > 0:
                bpy.ops.export_scene.gltf(
                    filepath=NERVOUS_RAW_GLB,
                    export_format="GLB",
                    use_selection=True,
                )

        status["nervous_meshes_selected"] = nervous_selected
        status["nervous_glb_exists"] = os.path.exists(NERVOUS_RAW_GLB)
        status["nervous_glb_bytes"] = (
            os.path.getsize(NERVOUS_RAW_GLB) if os.path.exists(NERVOUS_RAW_GLB) else 0
        )
        status["landmarks_json_bytes"] = (
            os.path.getsize(LANDMARKS_JSON) if os.path.exists(LANDMARKS_JSON) else 0
        )
        status["ok"] = True

        with open(STATUS_JSON, "w", encoding="utf-8") as f:
            json.dump(status, f, indent=2, ensure_ascii=False)

        show_popup(
            f"Concluido com sucesso!\n"
            f"Sistema Nervoso exportado: {nervous_selected} estruturas\n"
            f"Pode voltar ao VS Code e avisar 'pronto'!"
        )

    except Exception as exc:
        status["error"] = str(exc)
        status["traceback"] = traceback.format_exc()
        with open(STATUS_JSON, "w", encoding="utf-8") as f:
            json.dump(status, f, indent=2, ensure_ascii=False)
        show_popup(f"Erro ao exportar: {exc}\nDetalhes salvos em export_status.json", icon="ERROR")
        raise

    finally:
        for obj_name, h_get, h_vp, h_sel in saved_obj_state:
            try:
                obj = bpy.data.objects.get(obj_name)
                if obj is not None:
                    obj.hide_set(h_get)
                    obj.hide_viewport = h_vp
                    obj.hide_select = h_sel
            except Exception:
                pass

        try:
            restore_lc_tree(
                bpy.context.view_layer.layer_collection, saved_lc_map, saved_col_map
            )
        except Exception:
            pass

        for o in list(bpy.context.selected_objects):
            try:
                o.select_set(False)
            except Exception:
                pass

        bpy.context.view_layer.update()


if __name__ == "__main__":
    main()
