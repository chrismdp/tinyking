import { familyLeads } from "game/family_leads";
import { villageArea } from "game/settlement_details";
import { label } from "render/labels";
import { commonBoundary } from "render/customs_bounds";
import { resourcePermission } from "game/village_customs";
import { createNightLights } from "render/night_lights";
import { displayName } from "game/knowledge";
import { fenceFootprints, fenceRevision } from "game/fences";
import * as THREE from "three";

import { Hex, HEX_SIZE } from "game/map";
import { entityExists, fullEntity } from "game/entities";
import { topController } from "game/playable";
import { frozenAt } from "game/climate";
import { localHabitat } from "game/biome_field";
import { localWeather, weatherAtPoint, coldEnough } from "game/weather";
import { homeOf } from "game/overworld";
import { groundForState } from "game/geography";

import * as models from "render/models";
import { realmColour } from "render/colours";
import { lookOf } from "render/biomes";
import { createTerrain } from "render/terrain";
import { createInstances } from "render/instances";
import { villageModel, fenceModel, animateWorkplace } from "render/villages";
import { createForest } from "render/forest";
import { introActive, arrivalTiles } from "game/intro";
import { createCameraRig, arrivalShot, MAX_GAMEPLAY_DISTANCE } from "render/camera";
import { createWeatherView } from "render/weather";
import { weatherLight, skyAt, SUNSET_TINT, NIGHT_TINT } from "render/sky";

const hexKey = point => Hex().fromPoint(point).toString();

// A name belongs to a visible person, not to a body behind an opaque roof.
export function personLabelVisible(camera, position, height, roofs, ray = new THREE.Raycaster()) {
  return [.9,.5].some(fraction => {
    const target = position.clone().add(new THREE.Vector3(0,height*fraction,0));
    const distance = target.distanceTo(camera.position);
    ray.set(camera.position,target.sub(camera.position).normalize());
    ray.far = Math.max(0,distance-.1);
    return !ray.intersectObjects(roofs,false).length;
  });
}

const SUN = 3.4;
const SKY = 1.0;
const WHITE = new THREE.Color(0xFFFFFF);
const SUNSET = new THREE.Color(SUNSET_TINT);
const NIGHT = new THREE.Color(NIGHT_TINT);

// NOTE: Draws the game in 3D. It owns nothing in the simulation: each frame
// it reads ecs.spatial for moving things and rebuilds whatever the game has
// listed in state.redraws.
export function createWorldView(renderer, state, { t, onSelect }) {
  const canvas = renderer.domElement;

  const ground = groundForState(state);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);

  const camera = new THREE.PerspectiveCamera(40, canvas.clientWidth / Math.max(1, canvas.clientHeight), 5, 12000);

  const hemisphere = new THREE.HemisphereLight(0xDDE8FF, 0x4A4030, SKY);
  scene.add(hemisphere);
  const sun = new THREE.DirectionalLight(0xFFFFFF, SUN);
  sun.position.set(-0.7, 0.8, 0.45);
  scene.add(sun);

  let terrain = createTerrain(state, ground);
  let geography = state.map.geography;
  let changedMap = false;
  scene.add(terrain.mesh);
  const forest = createForest();
  scene.add(forest.mesh);
  const weatherView = createWeatherView(ground);
  scene.add(weatherView.mesh);
  const nightLights = createNightLights(ground);
  scene.add(nightLights.mesh);

  const instances = createInstances();
  scene.add(instances.mesh);
  const settlementOverlay=new THREE.Group();
  scene.add(settlementOverlay);
  const villageLabels=new Map();
  const familyLabels=new Map();
  let areaOutline=null, areaKey=null;
  const updateSettlements = () => {
    for(const village of Object.values(state.villages || {})) {
      const centre=village.sharedPlaces?.find(id=>state.ecs.meetingPlace?.[id]?.kind=="green");
      if(!centre)continue;
      let name=villageLabels.get(village.id);
      if(!name) {
        name=label(village.name,{height:32,colour:"#f7e8be",background:"rgba(37,47,39,0.85)"});
        name.name="village-name";name.userData.entityId=centre;
        villageLabels.set(village.id,name);settlementOverlay.add(name);
      }
      const p=state.ecs.spatial[centre];
      name.position.set(p.x,ground.heightAt(p.x,p.y)+90,p.y);
      name.visible=isKnown(p) && !introActive(state);
    }
    const leads=familyLeads(state),keys=new Set(leads.map(l=>l.personId+":"+l.placeId));
    for(const [key,marker] of familyLabels)if(!keys.has(key)) {
      settlementOverlay.remove(marker);models.disposeObject(marker);familyLabels.delete(key);
    }
    for(const lead of leads) {
      const key=lead.personId+":"+lead.placeId;
      let marker=familyLabels.get(key);
      if(!marker) {
        marker=label("◆ "+lead.name+" · "+(lead.kind=="home"?"door":lead.placeName),{height:23,fontSize:12,colour:"#ffe29a",background:"rgba(49,38,29,0.94)"});
        marker.name="family-lead";marker.userData.entityId=lead.placeId;
        familyLabels.set(key,marker);settlementOverlay.add(marker);
      }
      const same=leads.filter(l=>l.placeId==lead.placeId).findIndex(l=>l.personId==lead.personId);
      marker.position.set(lead.point.x,ground.heightAt(lead.point.x,lead.point.y)+115+same*26,lead.point.y);
      marker.visible=!introActive(state);
    }
    const villageId=state.ecs.village?.[state.ui.selected]?.villageId;
    const key=[villageId,state.landUseRevision,state.ui.playerId,knownCount,revealAll,[...arrivalKnown].join("|")].join(":");
    if(key!=areaKey) {
      if(areaOutline) {settlementOverlay.remove(areaOutline);models.disposeObject(areaOutline);}
      areaOutline=null;areaKey=key;
      if(villageId && state.villages?.[villageId]?.origin) {
        areaOutline=new THREE.Group();areaOutline.name="village-area";
        for(const hex of villageArea(state,villageId)) {
          const h=Hex(...hex.split(",").map(Number)), p=h.toPoint();
          if(isKnown(p))areaOutline.add(models.hexOutline(ground,p,0xDFCA83));
        }
        settlementOverlay.add(areaOutline);
      }
    }
  };
  const objects = {};
  const deferredBuilds = new Set();
  const labelRay = new THREE.Raycaster();
  const people = new Set();
  let known = new Set();
  let knownCount = -1;
  let revealAll = false;
  let selected = [];
  let commonsOutline = null;
  let commonsRevision = null;
  let arrivalKnown = new Set();
  let lastIntro = null;
  let wasArriving = false;
  let shot = null;
  let campSetup = null;
  let controlledId = state.ui.playerId;
  let fencesVersion = "";
  let fenceIds = [];

  const isKnown = point => revealAll || known.has(hexKey(point)) || arrivalKnown.has(hexKey(point));

  // NOTE: the biome and morality of the tile under a point
  const lookAt = point => lookOf(state, (state.space[hexKey(point)] || []).find(e => state.ecs.mappable[e]));

  const refreshKnown = () => {
    const list = state.ecs.playable[state.ui.playerId].known;
    if (list.length == knownCount) {
      return false;
    }
    known = new Set(list.map(k => k.x + "," + k.y));
    knownCount = list.length;
    return true;
  };

  const showKnown = () => {
    for (const id in state.ecs.mappable) {
      terrain.show(id, isKnown(state.ecs.spatial[id]));
    }
    for (const id in objects) {
      if (objects[id].userData.hexKey) {
        objects[id].visible = revealAll || known.has(objects[id].userData.hexKey) || arrivalKnown.has(objects[id].userData.hexKey);
      }
    }
    for (const id of deferredBuilds) {
      const position = state.ecs.spatial[id];
      if (!position) deferredBuilds.delete(id);
      else if (isKnown(position)) state.redraws.push(id);
    }
    forest.invalidate();
    instances.invalidate();
  };

  const currentSelection = () => [state.ui.selected, state.ui.show && state.ui.show.selected_person]
    .filter(id => id);

  const remove = id => {
    deferredBuilds.delete(id);
    nightLights.remove(id);
    forest.remove(id);
    instances.remove(id);
    if (objects[id]) {
      scene.remove(objects[id]);
      models.disposeObject(objects[id]);
      delete objects[id];
    }
    people.delete(id);
  };

  // NOTE: The same choices, in the same order, as the 2D renderer made.
  const build = id => {
    const ecs = state.ecs;
    const isSelected = selected.includes(id);
    if (!ecs.spatial[id] || ecs.personable?.[id]?.historical || ecs.possession?.[id]?.carried) return null;
    if (ecs.interior?.[id]) {
      return null;
    }
    if (ecs.mappable[id]) {
      terrain.show(id, isKnown(ecs.spatial[id]));
      return models.tileOverlay(ground, ecs, id, { selected: isSelected });
    }
    if (ecs.haulable && ecs.haulable[id]) {
      return ecs.haulable[id].heldBy ? null : models.groundItem(ground, ecs, id);
    }
    // NOTE: Must come _after_ haulable as otherwise logs would be rendered as trees!
    if (ecs.good[id] && ecs.good[id].type == "wood") {
      return models.tree(ground, ecs, id, {...lookAt(ecs.spatial[id]),...(ecs.tree?.[id]?.biome?{biome:ecs.tree[id].biome}:{})});
    }
    if (ecs.forageable && ecs.forageable[id]) {
      return models.foragePlant(ground, state, id);
    }
    if (ecs.fence?.[id] && !ecs.farmable?.[id] || ecs.backyard?.[id] || ecs.workplace?.[id] || ecs.meetingPlace?.[id] || ecs.pasture?.[id] || ecs.animal?.[id]) return villageModel(ground, state, id);
    if (ecs.discovery?.[id]) return models.discovery(ground,state,id);
    if (ecs.camp?.[id]) return models.camp(ground, state, id);
    if (ecs.shelter?.[id]) return models.shelter(ground, state, id);
    if (ecs.building[id]) {
      return models.building(ground, state, id, {
        playerOwned: topController(ecs, id) == state.ui.playerId,
        selected: isSelected
      });
    }
    if (ecs.personable[id]) {
      people.add(id);
      return models.person(state, fullEntity(ecs, id), t, {
        realm: realmColour(topController(ecs, id), state.ui.playerId),
        selected: isSelected
      });
    }
    if (ecs.farmable && ecs.farmable[id]) {
      const field = models.field(ground, state, id, { selected: isSelected });
      const enclosure = fenceModel(ground,state,id);
      if (enclosure) field.add(enclosure);
      return field;
    }
    if (ecs.stockpile && ecs.stockpile[id]) {
      return models.stockpile(ground, state, id, { selected: isSelected });
    }
    const e = fullEntity(ecs, id);
    throw "Cannot render entity " + id + ":" + JSON.stringify(e);
  };

  const rebuild = id => {
    remove(id);
    if (!entityExists(state.ecs, id)) {
      return;
    }
    // Undiscovered props have no visible mesh or pick target. Construct them
    // on discovery; moving people and animals still update every frame.
    const ecs = state.ecs, position = ecs.spatial[id];
    if (position && !ecs.mappable[id] && !ecs.personable[id] && !ecs.animal?.[id] && !isKnown(position)) {
      deferredBuilds.add(id);
      return;
    }
    const object = build(id);
    if (!object) {
      return;
    }
    object.userData.entityId = id;
    if (state.ecs.personable[id]) object.userData.knownName = displayName(state,id);
    if (!state.ecs.personable[id]) {
      object.userData.hexKey = hexKey(state.ecs.spatial[id]);
      object.visible = isKnown(state.ecs.spatial[id]);
    }
    objects[id] = object;
    nightLights.add(id, object);
    if ((state.ecs.good[id] && state.ecs.good[id].type == "wood" && !(state.ecs.haulable && state.ecs.haulable[id])) || state.ecs.forageable && state.ecs.forageable[id]) {
      forest.add(id, object);
    } else if (state.ecs.farmable?.[id] && !selected.includes(id) || state.ecs.backyard?.[id] || state.ecs.workplace?.[id] || state.ecs.meetingPlace?.[id] || state.ecs.pasture?.[id] || state.ecs.animal?.[id]) {
      instances.add(id, object);
    } else {
      scene.add(object);
    }
  };

  const followPerson = id => {
    const name = displayName(state, id);
    if (objects[id] && objects[id].userData.knownName != name) rebuild(id);
    const object = objects[id];
    const s = state.ecs.spatial[id];
    if (!object || !s) {
      return;
    }
    object.position.set(s.x, ground.heightAt(s.x, s.y), s.y);
    object.visible = !state.ecs.interior?.[id] && (isKnown(s) || (id == state.ui.playerId && introActive(state)));

    const ring = object.getObjectByName("ring");
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), models.surfaceNormal(ground, s.x, s.y));
    const controlled = object.getObjectByName("controlled-ring");
    if (controlled) controlled.quaternion.copy(ring.quaternion);

    const figure = object.getObjectByName("figure");
    if (state.ecs.planner[id]?.task?.[0] == "trade_work") figure.rotation.z = Math.sin(performance.now() / 180) * 0.07;
    else if (state.ecs.profession?.[id]) figure.rotation.z = 0;

    const last = object.userData.last;
    if (last) {
      const dx = s.x - last.x;
      const dz = s.y - last.y;
      if (dx * dx + dz * dz > 0.0001) {
        object.getObjectByName("figure").rotation.y = Math.atan2(dx, dz);
      }
    }
    object.userData.last = { x: s.x, y: s.y };
    if (id == state.ui.playerId && state.intro && !state.ecs.personable[id].dead) {
      models.poseArrivalPerson(object, state.intro, state.ecs.personable[id].size, {
        ground, camp: state.intro.campPoint
      });
    }
    const fire=state.ecs.planner[id]?.world.byFire,at=state.ecs.spatial[fire];
    models.poseFiresidePerson(object,state.ecs.personable[id],at && {x:at.x-25,y:at.y-10});
  };

  // Keep ordinary activity where it fits; the player and selected encounter
  // retain their full wording. Recompute after movement and camera changes.
  const showActivities = () => {
    const overlaps = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
    const activities = [];
    // Sprites face the camera: stack them along screen-up, not world-up.
    // World-up foreshortens at local camera angles and makes a bubble collide
    // with its own name, especially when the name has a minimum pixel size.
    const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    const pixelSize = object => {
      const at = object.position.clone().add(new THREE.Vector3(0, object.userData.anchorHeight + 14, 0));
      const depth = -at.applyMatrix4(camera.matrixWorldInverse).z;
      return depth * 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.max(1, canvas.clientHeight);
    };
    const roofs = Object.entries(objects).filter(([id,object]) => object.visible &&
      (state.ecs.building[id] || state.ecs.shelter?.[id]?.stage == "house" || ["alehouse","chapel"].includes(state.ecs.meetingPlace?.[id]?.kind)))
      .map(([,object]) => { object.updateMatrixWorld(true); const part=object.children[0]; return part?.isMesh ? part : part?.children[0]; }).filter(mesh=>mesh?.isMesh);
    for (const id of people) {
      const object=objects[id];
      object.userData.labelVisible=object.visible && personLabelVisible(camera,object.position,object.userData.anchorHeight,roofs,labelRay);
      const activity = object.getObjectByName("activity");
      if (activity) {
        const aspect = activity.scale.x / activity.scale.y;
        const height = rig.distance <= 2400 ? Math.max(15, pixelSize(object) * 20) : 15;
        activity.scale.set(height * aspect, height, 1);
        activity.position.set(0, object.userData.anchorHeight + 14, 0);
      }
      for (const key of ["person-name","activity"]) {
        const text=object.getObjectByName(key);if(text)text.visible=object.userData.labelVisible;
      }
    }
    // Names have their own lane and are never culled to make room for activity.
    const nameBounds = [];
    for (const id of [...people].sort()) {
      const object = objects[id], text = object.getObjectByName("person-name");
      if (!text || !object.userData.labelVisible) continue;
      text.position.set(0, object.userData.anchorHeight + 14, 0);
      object.updateMatrixWorld(true);
      const depth = -text.getWorldPosition(new THREE.Vector3()).applyMatrix4(camera.matrixWorldInverse).z;
      const pixelHeight = depth * 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.max(1, canvas.clientHeight);
      const height = rig.distance <= 2400 ? Math.max(18, pixelHeight * 20) : 18;
      text.scale.set(height * text.userData.nameAspect, height, 1);
      let bounds;
      for (let lane = 0; lane <= nameBounds.length; lane++) {
        object.updateMatrixWorld(true);
        const point = text.getWorldPosition(new THREE.Vector3()), depth = -point.clone().applyMatrix4(camera.matrixWorldInverse).z;
        const centre = point.project(camera);
        const w = text.scale.x * camera.projectionMatrix.elements[0] / depth / 2, h = text.scale.y * camera.projectionMatrix.elements[5] / depth / 2;
        bounds = [centre.x-w,centre.y-h,centre.x+w,centre.y+h];
        if (!nameBounds.some(other=>overlaps(bounds,other))) break;
        text.position.addScaledVector(up, height + pixelHeight * 3);
      }
      nameBounds.push(bounds);
      const activity = object.getObjectByName("activity");
      if (activity) activity.position.copy(text.position).addScaledVector(up, height / 2 + activity.scale.y / 2 + pixelHeight * 3);
    }
    for (const id of people) {
      const object = objects[id], text = object.getObjectByName("activity");
      if (!object.userData.labelVisible || !text) continue;
      const at = text.getWorldPosition(new THREE.Vector3());
      const depth = -at.clone().applyMatrix4(camera.matrixWorldInverse).z;
      const centre = at.project(camera);
      const halfWidth = text.scale.x * camera.projectionMatrix.elements[0] / depth / 2;
      const halfHeight = text.scale.y * camera.projectionMatrix.elements[5] / depth / 2;
      const bounds = [centre.x - halfWidth, centre.y - halfHeight, centre.x + halfWidth, centre.y + halfHeight];
      const foot = object.position.clone().project(camera);
      const head = object.position.clone().add(new THREE.Vector3(0, object.userData.anchorHeight, 0)).project(camera);
      const bodyWidth = state.ecs.personable[id].size * camera.projectionMatrix.elements[0] / depth / 2;
      activities.push({ id, text, bounds,
        body: [Math.min(foot.x, head.x) - bodyWidth, Math.min(foot.y, head.y), Math.max(foot.x, head.x) + bodyWidth, Math.max(foot.y, head.y)],
        onScreen: depth > 0 && centre.z < 1 && overlaps(bounds, [-1, -1, 1, 1]),
        priority: id == state.ui.playerId || selected.includes(id) });
    }
    const shown = [...nameBounds];
    activities.sort((a, b) => Number(b.priority) - Number(a.priority));
    for (const activity of activities) {
      const { id, text, bounds, priority, onScreen } = activity;
      text.visible = onScreen && !nameBounds.some(other => overlaps(bounds,other)) && (priority || (!shown.some(other => overlaps(bounds, other)) &&
        !activities.some(other => other.id != id && overlaps(bounds, other.body))));
      if (text.visible) shown.push(bounds);
    }
  };

  const light = () => {
    const sky = skyAt(state.days);
    const { night, sunset } = sky;
    const cloud = weatherLight((weatherAtPoint(state, { x:rig.pose.x, y:rig.pose.z }) || {}).type);
    const tint = WHITE.clone().lerp(SUNSET, sunset).lerp(NIGHT, night * 1.6);
    tint.lerp(new THREE.Color(0xB7C2CE), cloud.grey);
    sun.color.copy(tint);
    sun.intensity = SUN * (1 - night * 1.2) * cloud.sun;
    hemisphere.color.copy(tint);
    hemisphere.intensity = SKY * (1 - night * 0.9) * cloud.sky;
    return 1;
  };

  const pickables = () => [settlementOverlay, terrain.mesh, forest.mesh, instances.mesh, ...Object.entries(objects)
    .filter(([id]) => !forest.has(id) && !instances.has(id)).map(([, object]) => object)];

  const pick = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      (clientX - rect.left) / rect.width * 2 - 1,
      -(clientY - rect.top) / rect.height * 2 + 1);
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(ndc, camera);
    for (const hit of raycaster.intersectObjects(pickables(), true)) {
      if (hit.object == terrain.mesh) {
        return terrain.tileAtVertex(hit.face.a);
      }
      if (hit.object.isInstancedMesh && hit.object.visible) {
        return hit.object.userData.entityIds[hit.instanceId];
      }
      let id = null;
      let visible = true;
      for (let o = hit.object; o && o != scene; o = o.parent) {
        visible = visible && o.visible;
        id = id || o.userData.entityId;
      }
      if (visible && id) {
        return id;
      }
    }
    return null;
  };

  // NOTE: the map's centre, and how far its flat sides and its points are
  // from it (to the middle of the rim hexes)
  const middle = Hex(state.map.centre.x, state.map.centre.y).toPoint();
  const apothem = state.map.radius * HEX_SIZE * 1.5;
  const circumradius = state.map.radius * HEX_SIZE * Math.sqrt(3);
  const wholeMapDistance = () => (circumradius + HEX_SIZE * 4) /
    (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * Math.min(1, camera.aspect));

  const rig = createCameraRig(camera, canvas, {
    bounds: { centre: middle, apothem },
    enabled: () => !introActive(state) && !state.ui.show?.world_overview,
    followTarget: () => revealAll ? null : state.ecs.spatial[state.ui.playerId],
    usableRect: () => {
      const width = canvas.clientWidth, height = canvas.clientHeight;
      const rect = { left: 12, top: 65, right: width - 12, bottom: height - 85 };
      let spaces=[rect];
      // Split around visible UI and aim into the largest remaining map area.
      // Use notice children: their stack also contains empty, transparent space.
      if (typeof document != "undefined") {
        for (const el of document.querySelectorAll("#status-strip, #journal, .panel, .people-sheet, .popper, #day-notices > *, #camera-actions, #village-news")) {
          const panel=el.getBoundingClientRect();
          if(!panel.width || !panel.height || getComputedStyle(el).visibility=="hidden")continue;
          const block={left:panel.left-16,top:panel.top-16,right:panel.right+16,bottom:panel.bottom+16};
          spaces=spaces.flatMap(r=>{
            if(block.right<=r.left || block.left>=r.right || block.bottom<=r.top || block.top>=r.bottom)return [r];
            return [{...r,right:Math.min(r.right,block.left)},{...r,left:Math.max(r.left,block.right)},
              {...r,bottom:Math.min(r.bottom,block.top)},{...r,top:Math.max(r.top,block.bottom)}]
              .filter(r=>r.right>r.left && r.bottom>r.top);
          });
        }
      }
      return spaces.sort((a,b)=>(b.right-b.left)*(b.bottom-b.top)-(a.right-a.left)*(a.bottom-a.top))[0] || rect;
    },
    maxDistance: () => revealAll ? Math.max(MAX_GAMEPLAY_DISTANCE, wholeMapDistance() * 1.5) : MAX_GAMEPLAY_DISTANCE,
    groundHeight: (x, z) => ground.heightAt(x, z),
    onClick: e => {
      const id = pick(e.clientX, e.clientY);
      if (id) {
        onSelect(id, e.pointerType == "touch");
      }
    }
  });

  const start = Hex(state.map.playerStartTile.x, state.map.playerStartTile.y).toPoint();
  rig.tilt(0.8);
  rig.lookAt(start.x, start.y, 1000);

  let lastFrame = performance.now();
  let besidePanel = false;
  let weatherHabitat=null,weatherPoint=null;
  const viewMetrics = () => ({ distance:rig.distance, pose:rig.pose, render:{...renderer.info?.render}, memory:{...renderer.info?.memory}, programs:renderer.info?.programs?.length,
    drawingBuffer: { width: canvas.width, height: canvas.height },
    days:state.days, active:state.travel?.active, maps:Object.keys(state.travel?.maps || {}).length, directory:Object.keys(state.travel?.people || {}).length,
    residents:Object.values(state.residents || {}).filter(Boolean).length, position:{...state.ecs.spatial[state.ui.playerId]}, jobs:state.ecs.manager?.[state.ui.playerId]?.jobs.length, nightLights:nightLights.metrics });
  const fitMap = () => {
    camera.far = Math.max(12000, wholeMapDistance() * 2);
    camera.updateProjectionMatrix();
    rig.tilt(1.45);
    rig.lookAt(middle.x - (besidePanel ? circumradius * 0.4 : 0), middle.y, wholeMapDistance());
  };

  return {
    camera,
    changeMap() {
      for (const id in objects) remove(id);
      deferredBuilds.clear();
      for (const name of villageLabels.values()) { settlementOverlay.remove(name); models.disposeObject(name); }
      villageLabels.clear();
      for(const marker of familyLabels.values()){settlementOverlay.remove(marker);models.disposeObject(marker);}
      familyLabels.clear();
      if (areaOutline) { settlementOverlay.remove(areaOutline); models.disposeObject(areaOutline); }
      areaOutline = null; areaKey = null;
      if (campSetup) { nightLights.remove("arrival-camp"); scene.remove(campSetup); models.disposeObject(campSetup); }
      campSetup = null;
      if (commonsOutline) { scene.remove(commonsOutline); models.disposeObject(commonsOutline); }
      commonsOutline = null; commonsRevision = null;
      known = new Set(); knownCount = -1; arrivalKnown = new Set();
      revealAll = false; selected = []; lastIntro = null; wasArriving = false; shot = null;
      fencesVersion = ""; fenceIds = []; weatherPoint = null; weatherHabitat = null;
      changedMap = true;
      state.redraws = Object.keys(state.ecs.spatial);
      rig.returnTo(state.ecs.spatial[state.ui.playerId] || start);
      rig.resumeFollow();
      canvas.style.filter = "";
    },
    recenter() {
      rig.returnTo(state.ecs.spatial[state.ui.playerId] || start);
    },
    get metrics() { return viewMetrics(); },
    resumeFollow() { rig.resumeFollow(); },
    suspendFollow() { rig.suspendFollow(); },
    get following() { return rig.following; },
    get cameraDistance() { return rig.distance; },
    get terrain() { return terrain; },
    // Observer control for reproducible village inspection and captures.
    focusOn(point, distance = 1000) {
      rig.focusOn(point,distance);
    },
    frame() {
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastFrame) / 1000);
      lastFrame = now;

      if (changedMap || geography !== state.map.geography) {
        changedMap = false;
        geography = state.map.geography;
        scene.remove(terrain.mesh);
        terrain.dispose();
        terrain = createTerrain(state, ground);
        scene.add(terrain.mesh);
        state.redraws.push(...Object.keys(state.ecs.spatial));
        showKnown();
      }
      if (controlledId != state.ui.playerId) {
        state.redraws.push(controlledId,state.ui.playerId,...people);
        controlledId = state.ui.playerId; knownCount = -1;
        rig.resumeFollow(true);
      }
      const fences = fenceFootprints(state), version = fenceRevision(fences);
      if (version != fencesVersion) {
        state.redraws.push(...fenceIds,...fences.map(f=>f.id)); fencesVersion = version;
        fenceIds = fences.map(f=>f.id);
      }
      const arriving = introActive(state);
      const changedIntro = lastIntro != state.intro || wasArriving != arriving;
      if (changedIntro) {
        // Refresh cinematic label visibility even when the planner stays idle.
        if (state.intro) state.redraws.push(state.ui.playerId, ...people);
        if (campSetup) {
          nightLights.remove("arrival-camp");
          scene.remove(campSetup);
          models.disposeObject(campSetup);
          campSetup = null;
        }
        if (arriving) {
          campSetup = models.campSetup(ground, state.intro.campPoint);
          nightLights.add("arrival-camp", campSetup);
          scene.add(campSetup);
        }
        arrivalKnown = new Set(arriving ? arrivalTiles(state).map(h => h.x + "," + h.y) : []);
        showKnown();
      }
      if (campSetup) models.poseCampSetup(campSetup, state.intro);
      const knownChanged = refreshKnown();
      if (knownChanged) {
        showKnown();
      }

      const nowSelected = currentSelection();
      if (knownChanged || nowSelected.join() != selected.join() || commonsRevision != state.landUseRevision) {
        commonsRevision = state.landUseRevision;
        if (commonsOutline) { scene.remove(commonsOutline); models.disposeObject(commonsOutline); commonsOutline = null; }
        const tree = nowSelected.find(id => state.ecs.tree?.[id] || state.ecs.good?.[id]?.type == "wood" && !state.ecs.haulable?.[id]);
        const permission = tree && resourcePermission(state, state.ui.playerId, tree);
        if (permission?.kind == "common") { commonsOutline = commonBoundary(state, ground, permission.villageId, isKnown); scene.add(commonsOutline); }
        state.redraws.push(...selected, ...nowSelected);
        selected = nowSelected;
      }

      if (state.redraws.length > 0) {
        const dirty = new Set(state.redraws);
        state.redraws = [];
        for (const id of dirty) {
          rebuild(id);
        }
      }
      updateSettlements();
      terrain.update();
      const lod = { people: true, props: true };
      forest.mesh.visible = lod.props; instances.mesh.visible = lod.props;
      forest.setDistant(rig.distance > 3000);
      if (lod.props) forest.update();
      const weather = localWeather(state);
      if (weather && lod.props) forest.setWind(weather.wind, weather.type == "storm", now / 1000);

      if (lod.props) {
        for (const id in state.ecs.animal || {}) {
          const object = objects[id], p = state.ecs.spatial[id];
          if (!object) continue;
          object.position.set(p.x, ground.heightAt(p.x, p.y), p.y);
          object.rotation.y = state.ecs.animal[id].facing;
          object.visible = isKnown(p);
          instances.invalidate(id);
        }
        for (const id in state.ecs.workplace || {}) if (objects[id]) {
          animateWorkplace(state, id, objects[id], now / 1000);
          if (objects[id].getObjectByName("smoke")) instances.invalidate(id);
        }
        instances.update();
      }

      for (const id of people) {
        if (lod.people) followPerson(id);
        else if (objects[id]) objects[id].visible = false;
      }

      for (const id of selected) {
        const marker = objects[id] && objects[id].getObjectByName("marker");
        if (marker) {
          marker.position.y = marker.userData.bob + Math.sin(now / 250) * 2;
          marker.rotation.y = now / 600;
        }
      }

      const localLight = light();
      if (state.intro && (arriving || changedIntro)) {
        const target = arrivalShot(state.intro, state.ecs.spatial[state.ui.playerId], state.intro.campPoint, camera.aspect, ground.heightAt);
        if (!shot || changedIntro) shot = target;
        else {
          const ease = 1 - Math.exp(-dt * 7);
          for (const key of Object.keys(target)) shot[key] += (target[key] - shot[key]) * ease;
        }
        rig.shot(shot);
      } else rig.update(dt);
      if (lod.people) showActivities();
      lastIntro = state.intro;
      wasArriving = arriving;
      weatherView.mesh.visible = true;
      if (weatherView.mesh.visible) {
        const pose=rig.pose,point={x:pose.x,y:pose.z};
        const elevation=ground.heightAt(point.x,point.y);
        if(!weatherPoint || point.x!==weatherPoint.x || point.y!==weatherPoint.y || elevation!==weatherPoint.elevation) {
          weatherPoint={...point,elevation};weatherHabitat=localHabitat(state.world,point,elevation);
        }
        const habitat=weatherHabitat;
        weatherView.update(weatherAtPoint(state,point),camera,now/1000,
          ["grassland","steppe","savanna"].includes(habitat?.biome || homeOf(state.world).biome),
          habitat?frozenAt(habitat,state.days):coldEnough(homeOf(state.world),state.days));
      }
      nightLights.update(state, { x:rig.pose.x, y:rig.pose.z }, now / 1000, lod.props ? localLight : 0);
      renderer.render(scene, camera);
    },
    resize(width, height) {
      renderer.setSize(width, height);
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
      if (revealAll) fitMap();
    },
    screenPosition(id) {
      const s = state.ecs.spatial[id];
      if (!s) {
        return { x: 0, y: 0 };
      }
      const lift = objects[id] ? objects[id].userData.anchorHeight || 0 : 0;
      const p = new THREE.Vector3(s.x, ground.heightAt(s.x, s.y) + lift, s.y).project(camera);
      const rect = canvas.getBoundingClientRect();
      return {
        x: rect.left + (p.x + 1) / 2 * rect.width,
        y: rect.top + (1 - p.y) / 2 * rect.height
      };
    },
    setDesaturation(amount) {
      canvas.style.filter = amount > 0 ? "grayscale(" + amount + ")" : "";
    },
    // NOTE: besidePanel moves the map right, out from under a panel on the left
    showWholeMap(options = {}) {
      if (!revealAll) {
        revealAll = true;
        rig.suspendFollow();
        showKnown();
        // NOTE: near enough straight down, and far enough back that the
        // hexagon's points (and a hex beyond) fit in the view
        besidePanel = options.besidePanel;
        fitMap();
      }
    },
    pick,
    ground,
    objectOf: id => objects[id],
    dispose() {
      rig.dispose();
      if (campSetup) models.disposeObject(campSetup);
      if (commonsOutline) models.disposeObject(commonsOutline);
      for (const id in objects) {
        remove(id);
      }
      terrain.dispose();
      forest.dispose();
      instances.dispose();
      weatherView.dispose();
      nightLights.dispose();
      for (const name of villageLabels.values()) { settlementOverlay.remove(name); models.disposeObject(name); }
      villageLabels.clear();
      for(const marker of familyLabels.values()){settlementOverlay.remove(marker);models.disposeObject(marker);}
      familyLabels.clear();
      for(const marker of familyLabels.values())models.disposeObject(marker);
      familyLabels.clear();
      if (areaOutline) models.disposeObject(areaOutline);
      canvas.style.filter = "";
    }
  };
}
