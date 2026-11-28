
export class CombatSystem {
  constructor() {
    this.players = {
      one: this.createPlayer(),
      two: this.createPlayer()
    };

    this.mode = "Versus";
    this.round = 1;
    this.maxRounds = 3;
    this.matchOver = false;
    this.keys = {};
  }

  createPlayer() {
    return {
      health: 100,
      energy: 0,
      x: 0,
      y: 0,
      jumping: false,
      crouching: false,
      blocking: false,
      attacking: false,
      wins: 0
    };
  }

  start(mode) {
    this.mode = mode;
    this.round = 1;
    this.maxRounds = mode === "Story" ? 1 : 3;
    this.matchOver = false;

    this.players.one = this.createPlayer();
    this.players.two = this.createPlayer();
  }

  move(player, direction) {
    if (this.matchOver) return;

    const fighter = this.players[player];
    if (!fighter || fighter.attacking) return;

    if (direction === "left") fighter.x -= 0.25;
    if (direction === "right") fighter.x += 0.25;

    fighter.x = Math.max(-8, Math.min(8, fighter.x));
  }

  jump(player) {
    const fighter = this.players[player];
    if (!fighter || fighter.jumping || this.matchOver) return;

    fighter.jumping = true;
    fighter.y = 2;

    setTimeout(() => {
      fighter.y = 0;
      fighter.jumping = false;
    }, 650);
  }

  crouch(player, active) {
    const fighter = this.players[player];
    if (fighter) fighter.crouching = active;
  }

  block(player, active) {
    const fighter = this.players[player];
    if (fighter) fighter.blocking = active;
  }

  attack(player, opponent, damage = 8) {
    if (this.matchOver) return;

    const attacker = this.players[player];
    const defender = this.players[opponent];

    if (!attacker || !defender) return;
    if (attacker.attacking) return;

    attacker.attacking = true;

    const distance = Math.abs(attacker.x - defender.x);

    if (distance <= 3 && !defender.blocking) {
      defender.health = Math.max(0, defender.health - damage);
      attacker.energy = Math.min(100, attacker.energy + 12);
    } else if (distance <= 3 && defender.blocking) {
      attacker.energy = Math.min(100, attacker.energy + 4);
    }

    setTimeout(() => {
      attacker.attacking = false;
    }, 350);

    this.checkRound();
  }

  useFinisher(player, opponent) {
    const attacker = this.players[player];
    const defender = this.players[opponent];

    if (!attacker || !defender) return false;
    if (attacker.energy < 100 || this.matchOver) return false;

    const distance = Math.abs(attacker.x - defender.x);

    if (distance > 3) return false;

    attacker.energy = 0;

    if (!defender.blocking) {
      defender.health = Math.max(0, defender.health - 35);
    }

    this.checkRound();
    return true;
  }

  checkRound() {
    const first = this.players.one;
    const second = this.players.two;

    if (first.health <= 0) {
      second.wins++;
      this.finishRound("two");
    } else if (second.health <= 0) {
      first.wins++;
      this.finishRound("one");
    }
  }

  finishRound(winner) {
    if (this.mode === "Story" || this.players[winner].wins >= 2) {
      this.matchOver = true;
      return;
    }

    this.round++;

    this.players.one.health = 100;
    this.players.two.health = 100;

    this.players.one.energy = 0;
    this.players.two.energy = 0;

    this.players.one.x = 0;
    this.players.two.x = 0;
  }

  getState() {
    return {
      mode: this.mode,
      round: this.round,
      maxRounds: this.maxRounds,
      matchOver: this.matchOver,
      playerOne: { ...this.players.one },
      playerTwo: { ...this.players.two }
    };
  }
}
