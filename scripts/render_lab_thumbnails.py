import math
import os
import bpy
from mathutils import Vector

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUTPUT_DIR = os.path.join(REPO_ROOT, 'public', 'thumbnails')

SPECIMENS = [
    {
        'id': 'head-sagittal',
        'glb': os.path.join(REPO_ROOT, 'public', 'models', 'sections', 'head-sagittal.glb'),
        'out': os.path.join(OUTPUT_DIR, 'head-sagittal.webp'),
        'rot_z': -math.pi / 2,
    },
    {
        'id': 'brain-midsagittal',
        'glb': os.path.join(REPO_ROOT, 'public', 'models', 'sections', 'brain-midsagittal.glb'),
        'out': os.path.join(OUTPUT_DIR, 'brain-midsagittal.webp'),
        'rot_z': 0.0,
    },
]


def srgb_to_linear(c):
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def setup_world_and_render(scene):
    # Tenta EEVEE (5.x / 4.x), com fallback para CYCLES
    engine_prop = scene.render.bl_rna.properties['engine']
    available = [item.identifier for item in engine_prop.enum_items]
    if 'BLENDER_EEVEE_NEXT' in available:
        scene.render.engine = 'BLENDER_EEVEE_NEXT'
    elif 'BLENDER_EEVEE' in available:
        scene.render.engine = 'BLENDER_EEVEE'
    else:
        scene.render.engine = 'CYCLES'
        scene.cycles.samples = 24

    scene.render.resolution_x = 800
    scene.render.resolution_y = 500
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.quality = 88
    scene.render.film_transparent = False

    # Color management limpo (Standard preserva #111317 exato no fundo)
    scene.view_settings.view_transform = 'Standard'
    scene.view_settings.look = 'None'
    scene.view_settings.exposure = 0.0

    world = bpy.data.worlds.new('StudioWorld')
    scene.world = world
    world.use_nodes = True
    nodes = world.node_tree.nodes
    links = world.node_tree.links
    nodes.clear()

    # Fundo exato #111317 para a câmera, iluminação ambiente suave para o objeto
    bg_cam = nodes.new('ShaderNodeBackground')
    bg_cam.inputs['Color'].default_value = (
        srgb_to_linear(0x11 / 255.0),
        srgb_to_linear(0x13 / 255.0),
        srgb_to_linear(0x17 / 255.0),
        1.0,
    )
    bg_cam.inputs['Strength'].default_value = 1.0

    bg_env = nodes.new('ShaderNodeBackground')
    bg_env.inputs['Color'].default_value = (0.28, 0.30, 0.34, 1.0)
    bg_env.inputs['Strength'].default_value = 0.65

    light_path = nodes.new('ShaderNodeLightPath')
    mix = nodes.new('ShaderNodeMixShader')
    out = nodes.new('ShaderNodeOutputWorld')

    links.new(light_path.outputs['Is Camera Ray'], mix.inputs['Fac'])
    links.new(bg_env.outputs['Background'], mix.inputs[1])
    links.new(bg_cam.outputs['Background'], mix.inputs[2])
    links.new(mix.outputs['Shader'], out.inputs['Surface'])


def add_studio_lights():
    # Key light frontal-lateral suave
    key_data = bpy.data.lights.new('KeyLight', type='AREA')
    key_data.energy = 120
    key_data.size = 3.0
    key_data.color = (1.0, 0.99, 0.97)
    key_obj = bpy.data.objects.new('KeyLight', key_data)
    bpy.context.collection.objects.link(key_obj)
    key_obj.location = (1.8, -3.2, 1.6)
    direction = Vector((0.0, 0.0, 0.0)) - key_obj.location
    key_obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()

    # Fill light suave do lado oposto
    fill_data = bpy.data.lights.new('FillLight', type='AREA')
    fill_data.energy = 65
    fill_data.size = 3.5
    fill_data.color = (0.92, 0.96, 1.0)
    fill_obj = bpy.data.objects.new('FillLight', fill_data)
    bpy.context.collection.objects.link(fill_obj)
    fill_obj.location = (-2.2, -2.6, 0.4)
    direction = Vector((0.0, 0.0, 0.0)) - fill_obj.location
    fill_obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()

    # Rim light discreto de recorte
    rim_data = bpy.data.lights.new('RimLight', type='AREA')
    rim_data.energy = 50
    rim_data.size = 2.5
    rim_data.color = (0.95, 0.97, 1.0)
    rim_obj = bpy.data.objects.new('RimLight', rim_data)
    bpy.context.collection.objects.link(rim_obj)
    rim_obj.location = (0.0, 2.4, 2.0)
    direction = Vector((0.0, 0.0, 0.0)) - rim_obj.location
    rim_obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()


def get_mesh_bounds(objects):
    min_v = Vector((float('inf'), float('inf'), float('inf')))
    max_v = Vector((float('-inf'), float('-inf'), float('-inf')))
    depsgraph = bpy.context.evaluated_depsgraph_get()
    for obj in objects:
        if obj.type != 'MESH':
            continue
        eval_obj = obj.evaluated_get(depsgraph)
        for corner in eval_obj.bound_box:
            w = eval_obj.matrix_world @ Vector(corner)
            min_v.x = min(min_v.x, w.x)
            min_v.y = min(min_v.y, w.y)
            min_v.z = min(min_v.z, w.z)
            max_v.x = max(max_v.x, w.x)
            max_v.y = max(max_v.y, w.y)
            max_v.z = max(max_v.z, w.z)
    return min_v, max_v


def render_specimen(spec):
    clear_scene()
    scene = bpy.context.scene
    setup_world_and_render(scene)

    bpy.ops.import_scene.gltf(filepath=spec['glb'])

    # Cria pivot pai para rotacionar e centralizar todos os objetos importados
    imported = list(bpy.context.scene.objects)
    root = bpy.data.objects.new('SpecimenRoot', None)
    bpy.context.collection.objects.link(root)
    for obj in imported:
        if obj.parent is None:
            obj.parent = root

    root.rotation_euler = (0.0, 0.0, spec['rot_z'])
    bpy.context.view_layer.update()

    min_v, max_v = get_mesh_bounds(imported)
    center = (min_v + max_v) * 0.5
    size = max_v - min_v
    max_dim = max(size.x, size.y, size.z, 1e-4)

    # Normaliza para ~1.2 unidades de altura/largura e centraliza na origem
    scale = 1.2 / max_dim
    root.scale = (scale, scale, scale)
    bpy.context.view_layer.update()

    min_v, max_v = get_mesh_bounds(imported)
    center = (min_v + max_v) * 0.5
    root.location = (-center.x, -center.y, -center.z)
    bpy.context.view_layer.update()

    min_v, max_v = get_mesh_bounds(imported)
    size = max_v - min_v

    add_studio_lights()

    # Câmera frontal (-Y olhando para origem) com enquadramento limpo e margem confortável
    cam_data = bpy.data.cameras.new('ThumbnailCam')
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new('ThumbnailCam', cam_data)
    bpy.context.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    aspect = 800.0 / 500.0
    vfov = 2.0 * math.atan(cam_data.sensor_width / (2.0 * aspect * cam_data.lens))
    hfov = 2.0 * math.atan(cam_data.sensor_width / (2.0 * cam_data.lens))

    dist_v = (size.z * 0.5) / math.tan(vfov * 0.5)
    dist_h = (size.x * 0.5) / math.tan(hfov * 0.5)
    dist = max(dist_v, dist_h) * 1.28 + size.y * 0.55

    # Leve ângulo 3/4 bem sutil para dar volume tridimensional sem perder a face de corte
    cam_obj.location = (dist * 0.08, -dist, dist * 0.04)
    direction = Vector((0.0, 0.0, 0.0)) - cam_obj.location
    cam_obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()

    os.makedirs(OUTPUT_DIR, exist_ok=True)
    scene.render.filepath = spec['out']
    bpy.ops.render.render(write_still=True)
    print(f"Rendered {spec['id']} -> {spec['out']}")


def main():
    for spec in SPECIMENS:
        render_specimen(spec)


if __name__ == '__main__':
    main()
