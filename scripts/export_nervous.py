import json
import os
import re
import traceback
import bpy

PROJECT_DIR = r"C:\Users\jjjoa\OneDrive\Documentos\projeto2027"
NERVOUS_RAW_GLB = os.path.join(PROJECT_DIR, "public", "models", "nervous_raw.glb")
STATUS_JSON = os.path.join(PROJECT_DIR, "scripts", "export_status.json")

LABEL_SUFFIX_RE = re.compile(r"\.(j|t|g|i|s|e)(\.\d+)?$", re.IGNORECASE)


def enable_lc_tree(lc, target_names):
    if lc is None or getattr(lc, "collection", None) is None:
        return
    if lc.collection.name in target_names:
        if lc.exclude:
            lc.exclude = False
        lc.hide_viewport = False
        lc.collection.hide_viewport = False
        lc.collection.hide_select = False
    for child in lc.children:
        enable_lc_tree(child, target_names)


def show_popup(message, title="Atlas Anatomico 3D", icon="INFO"):
    def draw(self, _context):
        for line in message.split("\n"):
            self.layout.label(text=line)

    try:
        bpy.context.window_manager.popup_menu(draw, title=title, icon=icon)
    except Exception:
        pass


def main():
    os.makedirs(os.path.dirname(NERVOUS_RAW_GLB), exist_ok=True)
    status = {"ok": False, "script": "export_nervous.py"}

    try:
        nervous_col = None
        for col in bpy.data.collections:
            if col is not None and (
                col.name.startswith("7:") or "nervous system" in col.name.lower()
            ):
                nervous_col = col
                break

        if nervous_col is None:
            raise RuntimeError("Colecao '7: Nervous system & Sense organs' nao encontrada.")

        target_names = {nervous_col.name}
        for sub in nervous_col.children_recursive:
            if sub is not None:
                target_names.add(sub.name)

        view_layer = bpy.context.view_layer
        enable_lc_tree(view_layer.layer_collection, target_names)
        view_layer.update()

        for o in list(bpy.context.selected_objects):
            if o is not None:
                o.select_set(False)

        selected_count = 0
        first_mesh = None

        for obj in list(nervous_col.all_objects):
            if obj is None:
                continue
            if getattr(obj, "type", None) != "MESH":
                continue
            obj_name = getattr(obj, "name", "") or ""
            if not obj_name or LABEL_SUFFIX_RE.search(obj_name):
                continue

            cols = [c.name.lower() for c in getattr(obj, "users_collection", []) if c is not None]
            if any("label" in c or "line" in c for c in cols):
                continue

            try:
                obj.hide_viewport = False
                obj.hide_select = False
                obj.hide_set(False)
                obj.select_set(True)
                if obj.select_get():
                    selected_count += 1
                    if first_mesh is None:
                        first_mesh = obj
            except Exception:
                continue

        if first_mesh is not None:
            view_layer.objects.active = first_mesh

        bpy.ops.export_scene.gltf(
            filepath=NERVOUS_RAW_GLB,
            export_format="GLB",
            use_selection=True,
        )

        status["ok"] = True
        status["nervous_meshes_selected"] = selected_count
        status["nervous_glb_bytes"] = (
            os.path.getsize(NERVOUS_RAW_GLB) if os.path.exists(NERVOUS_RAW_GLB) else 0
        )
        with open(STATUS_JSON, "w", encoding="utf-8") as f:
            json.dump(status, f, indent=2, ensure_ascii=False)

        show_popup(
            f"Concluido com sucesso!\n"
            f"Sistema Nervoso exportado: {selected_count} estruturas.\n"
            f"Pode avisar 'pronto' no VS Code!"
        )

    except Exception as exc:
        status["error"] = str(exc)
        status["traceback"] = traceback.format_exc()
        with open(STATUS_JSON, "w", encoding="utf-8") as f:
            json.dump(status, f, indent=2, ensure_ascii=False)
        show_popup(f"Erro: {exc}", icon="ERROR")
        raise


if __name__ == "__main__":
    main()
