
export class AnimationManager {
  constructor() {
    this.animations = new Map();
  }

  register(fighter, animations = {}) {
    this.animations.set(fighter, {
      current: "idle",
      clips: animations,
      mixer: null
    });
  }

  setAnimation(fighter, animationName) {
    const data = this.animations.get(fighter);
    if (!data) return;

    if (data.current === animationName) return;

    data.current = animationName;

    // Use real animation clips when a model is connected.
    if (data.mixer && data.clips[animationName]) {
      if (data.activeAction) {
        data.activeAction.fadeOut(0.15);
      }

      const action = data.mixer.clipAction(
        data.clips[animationName]
      );

      action.reset();
      action.fadeIn(0.15);
      action.play();

      data.activeAction = action;
    }
  }

  connectModel(fighter, clips = {}) {
    this.register(fighter, clips);
  }

  update(deltaTime) {
    for (const data of this.animations.values()) {
      if (data.mixer) {
        data.mixer.update(deltaTime);
      }
    }
  }

  remove(fighter) {
    this.animations.delete(fighter);
  }

  clear() {
    this.animations.clear();
  }
}
