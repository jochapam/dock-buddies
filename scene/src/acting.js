// All envelopes use scene seconds. There are no independent timers running
// behind a nap, an activity switch or a suspended web view.
const ease = x => { x = Math.max(0, Math.min(1,x)); return x*x*(3-2*x); };
export const pulse = (t,a,b,c,d) => ease((t-a)/(b-a))*ease((d-t)/(d-c));

export function greeting(age, length) {
  const t = age/length;
  return -.055*pulse(t,0,.055,.07,.16) + .048*pulse(t,.12,.24,.69,.87)
    - .045*pulse(t,.8,.895,.91,.99) + .012*pulse(t,.93,.98,1,1.075);
}

export function balance(up, stretch) {
  // Lean into the push, rock back over the feet, then soften the knees.
  return .14*Math.sin(Math.PI*up) - .045*pulse(stretch,.45,.65,.68,.82);
}

export function drowsy(t, sleep, offset) {
  const nod = pulse(sleep,.03+offset,.26+offset,.28+offset,.38+offset);
  const catchUp = pulse(sleep,.31+offset,.39+offset,.4+offset,.52+offset);
  const twitch = pulse((t+offset*86)%23,11,11.09,11.15,11.42)*ease((sleep-.85)/.15);
  return {pitch:.145*nod-.058*catchUp+.09*ease((sleep-.53)/.47), shut:nod>.62, twitch};
}

export function drinking(age, available) {
  return {
    swallow: available*pulse(age,1.24,1.47,1.56,1.83),
    content: available*pulse(age,2.65,3.13,3.68,4.06),
    exhale: available*pulse(age,3.05,3.45,3.6,4.44)
  };
}

export function snuggle(age, amount) {
  const u = age%8.6;
  const lift = amount*pulse(u,.36,1.18,3.09,4.07);
  const squeeze = amount*pulse(u,.9,1.45,2.62,3.57);
  const nuzzle = squeeze*Math.sin((u-1.5)*5.2);
  const shift = amount*pulse(u,4.21,4.89,6.45,7.88);
  const tail = amount*(pulse(u,1.25,1.8,2.98,3.96)-.45*pulse(u,3.56,4.08,4.16,4.82));
  return {lift,squeeze,nuzzle,shift,tail};
}

export function duet(kind, age, weight) {
  const cue = (...points) => weight*pulse(age,...points);
  const copy = kind === 'copy', fix = kind === 'fix';
  const mimic = u => .10*pulse(u,.15,.72,1.03,1.55)-.063*pulse(u,1.24,1.75,1.9,2.36);
  return {
    barry: copy ? weight*mimic(age) : 0,
    nom: copy ? weight*mimic(age-.54) : 0,
    look: copy ? cue(.35,.66,3.65,3.98) : fix ? cue(.4,1,2.6,3.1) : 0,
    notice: copy ? cue(2.4,3.34,4.82,5.76) : fix ? cue(.1,.87,3.02,3.99) : 0,
    away: copy ? cue(3.68,4.04,4.97,5.84) : 0,
    reach: fix ? cue(.62,1.67,2.51,3.37) : 0,
    crooked: fix ? cue(0,.52,1.67,2.3)-.16*cue(2.13,2.36,2.42,2.73) : 0
  };
}

// Hand contacts are separate from the longer anticipations and reactions.
export function contact(kind, t, weight) {
  const cue = (name,...edges) => kind===name ? weight*pulse(t,...edges) : 0;
  const press = cue('pat',1.16,1.43,1.52,1.89) + cue('pat',1.91,2.19,2.32,2.79);
  const pull = cue('tug',1,1.3,1.4,1.68) + cue('tug',1.74,2.02,2.18,2.54);
  return {
    pat:cue('pat',.35,1.17,2.76,3.73), press,
    tug:cue('tug',.17,.93,2.6,3.34), pull,
    notice:cue('tug',1.48,2.43,3.71,4.64)+cue('pat',0,.75,3.13,4.4),
    offer:cue('offer',.15,1.52,3.58,5.01),
    accept:cue('offer',1.16,2.11,3.22,4.2),
    nudge:cue('wake',.04,.86,1.51,2.38),
    tap:cue('wake',.76,1.07,1.16,1.56),
    rouse:cue('wake',1.05,1.57,1.67,2.68)
  };
}

export function idleGestures(t, available) {
  const bunny = t%31, bear = t%53;
  return {
    flick:available*(pulse(bunny,.7,.86,.92,1.24)-.45*pulse(bunny,1.05,1.27,1.31,1.63)),
    toes:available*pulse(bunny,3,3.47,5.32,5.98)*Math.sin(12*bunny),
    wonder:available*pulse(bunny,12.85,13.65,15.45,16.45),
    inhale:available*pulse(bear,9.3,10.56,10.8,11.87),
    sigh:available*pulse(bear,10.83,11.8,12.12,13.68),
    shift:available*pulse(bear,1.72,3.66,4.5,6.66),
    rub:available*pulse(bear,14.12,15.25,16.92,18.08),
    wipe:Math.sin((bear-15.25)*9)*pulse(bear,15.18,15.52,16.61,17.06)
  };
}
