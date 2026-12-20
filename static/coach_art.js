/* Наставник 7.0: четыре анимированных персонажа (SVG + CSS-анимации).
 *
 *   CoachArt.svg('trainer')          → строка <svg> персонажа
 *   CoachArt.mount(el, 'cat', 'whip') → нарисовать в элемент и включить настроение
 *   CoachArt.mood(el, 'cheer')        → сменить настроение (анимация перезапускается)
 *
 * Настроения: idle (дышит, моргает), point (показывает пальцем), whip (щёлкает плёткой / стучит указкой / кричит в
 * мегафон / бьёт лапой), angry (трясётся, пар из ушей), cheer (прыгает, конфетти), ask (наклоняет голову, «?»).
 * Все персонажи собраны на одном «скелете»: плечо передней руки в точке (128,110), поэтому анимации общие.
 */
(() => {
  'use strict';

  const SKIN = '#f3c4a0', SKIN_DARK = '#dd9f78', INK = '#1b2440', NAVY = '#24345f';

  // ----------------------------------------------------------- общие детали
  const eyes = (y = 70, look = 0) => `
    <g class="c-eyes">
      <ellipse cx="${89 + look}" cy="${y}" rx="3.6" ry="4.2" fill="${INK}"/><ellipse cx="${111 + look}" cy="${y}" rx="3.6" ry="4.2" fill="${INK}"/>
      <circle cx="${90.3 + look}" cy="${y - 1.5}" r="1.2" fill="#fff"/><circle cx="${112.3 + look}" cy="${y - 1.5}" r="1.2" fill="#fff"/>
    </g>`;
  const mouths = (y = 86, color = '#7a2e2e') => `
    <path class="c-mouth c-mouth-idle" d="M92 ${y} q8 3 16 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path class="c-mouth c-mouth-open" d="M90 ${y - 2} q10 -3 20 0 q-2 11 -10 11 q-8 0 -10 -11z" fill="${color}" stroke="${INK}" stroke-width="2"/>
    <path class="c-mouth c-mouth-smile" d="M89 ${y - 2} q11 12 22 0" stroke="${INK}" stroke-width="2.6" fill="#fff" stroke-linecap="round"/>`;
  const blush = (y = 80) => `<g class="c-blush"><ellipse cx="82" cy="${y}" rx="6" ry="3.5" fill="#ff5d5d" opacity=".55"/><ellipse cx="118" cy="${y}" rx="6" ry="3.5" fill="#ff5d5d" opacity=".55"/></g>`;
  const steam = (y = 52) => `
    <g class="c-steam">
      <path class="c-puff c-puff1" d="M70 ${y} q-6 -6 0 -12 q6 -6 0 -12" stroke="#cfd6e6" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path class="c-puff c-puff2" d="M130 ${y} q6 -6 0 -12 q-6 -6 0 -12" stroke="#cfd6e6" stroke-width="4" fill="none" stroke-linecap="round"/>
    </g>`;
  const confetti = () => {
    const colors = ['#ffcf3f', '#ff5d8f', '#4fd1c5', '#7c9cff', '#9ae66e', '#ff9f43'];
    let out = '<g class="c-confetti">';
    for (let i = 0; i < 14; i++) {
      const x = 18 + (i * 37) % 166, d = (i * 0.13) % 1.2, r = (i * 47) % 360;
      out += `<rect x="${x}" y="-8" width="5" height="9" rx="1.5" fill="${colors[i % colors.length]}" transform="rotate(${r} ${x + 2} -4)" style="animation-delay:${d.toFixed(2)}s"/>`;
    }
    return out + '</g>';
  };
  const question = () => `<g class="c-question"><circle cx="160" cy="36" r="17" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
    <text x="160" y="44" text-anchor="middle" font-size="24" font-weight="800" fill="${INK}" font-family="Segoe UI, Arial">?</text></g>`;
  const burst = (word, color = '#ffcf3f') => `<g class="c-burst">
      <path d="M166 92 l7 -16 l3 14 l14 -9 l-6 14 l16 1 l-14 8 l12 10 l-16 -2 l2 16 l-10 -12 l-8 14 l-2 -16 l-14 6 l10 -12 l-14 -6 l16 -3z" fill="${color}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <text x="172" y="66" text-anchor="middle" font-size="${word.length > 6 ? 11 : 14}" font-weight="900" fill="${INK}" font-family="Segoe UI, Arial" class="c-word">${word}</text>
    </g>`;
  const lines = () => `<g class="c-motion" stroke="${INK}" stroke-width="2.5" stroke-linecap="round" opacity=".7">
      <path d="M150 70 l14 -6"/><path d="M154 82 l16 0"/><path d="M150 94 l14 6"/></g>`;
  const shadow = () => `<ellipse class="c-shadow" cx="100" cy="212" rx="48" ry="6" fill="#000" opacity=".22"/>`;

  // ----------------------------------------------------------- персонажи
  const CHARACTERS = {
    trainer: {
      name: 'Строгий тренер', word: 'ЩЁЛК!',
      body: () => `
        <g class="c-legs">
          <path d="M80 160 h18 v42 h-18z M102 160 h18 v42 h-18z" fill="${NAVY}"/>
          <path d="M84 162 v38 M116 162 v38" stroke="#fff" stroke-width="2.5" opacity=".9"/>
          <path d="M74 200 h26 q2 8 -4 9 h-22 q-4 -4 0 -9z M100 200 h26 q4 5 0 9 h-22 q-6 -1 -4 -9z" fill="#f5f7fb" stroke="${INK}" stroke-width="2"/>
        </g>
        <g class="c-arm-l"><path d="M74 108 q-14 18 -12 44" stroke="#d93a3a" stroke-width="15" stroke-linecap="round" fill="none"/>
          <circle cx="62" cy="154" r="8" fill="${SKIN}" stroke="${INK}" stroke-width="2"/></g>
        <g class="c-body">
          <path d="M70 104 q30 -12 60 0 l-6 60 h-48z" fill="#d93a3a" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M100 98 v66" stroke="#9e2323" stroke-width="2"/>
          <path d="M72 108 l-3 52 M128 108 l3 52" stroke="#fff" stroke-width="3" opacity=".85"/>
          <path d="M88 99 q12 18 24 0" stroke="#e8e8e8" stroke-width="2" fill="none"/>
          <rect x="104" y="114" width="13" height="7" rx="3" fill="#c9ced8" stroke="${INK}" stroke-width="1.8"/>
          <rect x="74" y="160" width="52" height="7" rx="2" fill="#9e2323"/>
        </g>
        <g class="c-head">
          <rect x="93" y="88" width="14" height="12" fill="${SKIN_DARK}"/>
          <circle cx="100" cy="72" r="26" fill="${SKIN}" stroke="${INK}" stroke-width="2.5"/>
          <ellipse cx="74" cy="74" rx="4" ry="6" fill="${SKIN}" stroke="${INK}" stroke-width="2"/><ellipse cx="126" cy="74" rx="4" ry="6" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
          <path d="M80 88 q20 16 40 0 q-2 10 -20 12 q-18 -2 -20 -12z" fill="#5a3a2a" opacity=".35"/>
          <path d="M73 62 q2 -24 27 -24 q25 0 27 24z" fill="${NAVY}" stroke="${INK}" stroke-width="2.5"/>
          <path d="M100 60 q26 -2 40 6 q-18 4 -40 0z" fill="${NAVY}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
          <circle cx="100" cy="40" r="3" fill="#d93a3a"/>
          <path class="c-brow" d="M82 61 l13 3 M118 61 l-13 3" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
          ${eyes(70)}${blush()}${mouths(86)}
        </g>`,
      arm: () => `
        <g class="c-arm-r">
          <path d="M126 108 q14 18 12 44" stroke="#d93a3a" stroke-width="15" stroke-linecap="round" fill="none"/>
          <g class="c-tool">
            <rect x="133" y="146" width="7" height="24" rx="3" fill="#6b3f22" stroke="${INK}" stroke-width="1.8" transform="rotate(-18 136 150)"/>
            <path class="c-lash c-lash-rest" d="M142 168 q10 18 -2 28 q-12 8 -2 14" stroke="#5b3216" stroke-width="3" fill="none" stroke-linecap="round"/>
            <path class="c-lash c-lash-snap" d="M142 168 q18 6 30 -6 q10 -10 22 -8" stroke="#5b3216" stroke-width="3" fill="none" stroke-linecap="round"/>
          </g>
          <circle cx="138" cy="154" r="8" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
        </g>`,
    },
    mentor: {
      name: 'Добрый наставник', word: 'тук-тук',
      body: () => `
        <g class="c-legs">
          <path d="M80 162 h18 v40 h-18z M102 162 h18 v40 h-18z" fill="#5b6475"/>
          <path d="M74 200 h26 q1 8 -4 9 h-22 q-4 -4 0 -9z M100 200 h26 q4 5 0 9 h-22 q-5 -1 -4 -9z" fill="#5a3a2a" stroke="${INK}" stroke-width="2"/>
        </g>
        <g class="c-arm-l"><path d="M74 108 q-14 18 -12 44" stroke="#3f7d5a" stroke-width="15" stroke-linecap="round" fill="none"/>
          <circle cx="62" cy="154" r="8" fill="${SKIN}" stroke="${INK}" stroke-width="2"/></g>
        <g class="c-body">
          <path d="M70 104 q30 -12 60 0 l-4 62 h-52z" fill="#3f7d5a" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M90 99 l10 30 l10 -30" fill="#eef1f6" stroke="${INK}" stroke-width="2"/>
          <path d="M96 106 l4 18 l4 -18 l-4 -4z" fill="#b23a48"/>
          <circle cx="100" cy="140" r="2.4" fill="#e8d9a8"/><circle cx="100" cy="152" r="2.4" fill="#e8d9a8"/>
          <rect x="108" y="128" width="12" height="9" rx="2" fill="#2f6347"/>
        </g>
        <g class="c-head">
          <rect x="93" y="88" width="14" height="12" fill="${SKIN_DARK}"/>
          <circle cx="100" cy="72" r="26" fill="${SKIN}" stroke="${INK}" stroke-width="2.5"/>
          <ellipse cx="74" cy="74" rx="4" ry="6" fill="${SKIN}" stroke="${INK}" stroke-width="2"/><ellipse cx="126" cy="74" rx="4" ry="6" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
          <path d="M75 66 q-4 -22 10 -26 q15 -10 30 0 q14 4 10 26 q-4 -12 -10 -14 q-15 6 -30 0 q-6 2 -10 14z" fill="#e6e9ef" stroke="${INK}" stroke-width="2"/>
          <path d="M78 82 q4 26 22 28 q18 -2 22 -28 q-6 8 -22 8 q-16 0 -22 -8z" fill="#eef1f6" stroke="${INK}" stroke-width="2"/>
          <path class="c-brow" d="M83 60 q6 -3 12 0 M105 60 q6 -3 12 0" stroke="#b9bfca" stroke-width="3.5" stroke-linecap="round" fill="none"/>
          ${eyes(70)}
          <g fill="none" stroke="${INK}" stroke-width="2"><circle cx="89" cy="70" r="8"/><circle cx="111" cy="70" r="8"/><path d="M97 70 h6"/></g>
          ${blush(82)}${mouths(88, '#9b4a4a')}
        </g>`,
      arm: () => `
        <g class="c-arm-r">
          <path d="M126 108 q14 18 12 44" stroke="#3f7d5a" stroke-width="15" stroke-linecap="round" fill="none"/>
          <g class="c-tool">
            <path d="M138 154 l40 -58" stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"/>
            <circle cx="178" cy="96" r="3.5" fill="#d93a3a"/>
          </g>
          <circle cx="138" cy="154" r="8" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
        </g>`,
    },
    sergeant: {
      name: 'Сержант', word: 'ОТСТАВИТЬ!',
      body: () => `
        <g class="c-legs">
          <path d="M80 160 h18 v38 h-18z M102 160 h18 v38 h-18z" fill="#4b5a2a"/>
          <path d="M76 190 h24 v10 q0 9 -6 9 h-20 q-4 -6 2 -19z M100 190 h24 q6 13 2 19 h-20 q-6 0 -6 -9z" fill="#2b2b2b" stroke="${INK}" stroke-width="2"/>
        </g>
        <g class="c-arm-l"><path d="M74 108 q-14 18 -12 44" stroke="#5f7036" stroke-width="15" stroke-linecap="round" fill="none"/>
          <circle cx="62" cy="154" r="8" fill="${SKIN}" stroke="${INK}" stroke-width="2"/></g>
        <g class="c-body">
          <path d="M70 104 q30 -12 60 0 l-6 60 h-48z" fill="#5f7036" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M80 118 h14 v12 h-14z M106 118 h14 v12 h-14z" fill="#53632f" stroke="${INK}" stroke-width="1.6"/>
          <path d="M100 100 v64" stroke="${INK}" stroke-width="1.6" opacity=".5"/>
          <path d="M72 106 l8 -4 l2 6z M128 106 l-8 -4 l-2 6z" fill="#e3c35a"/>
          <path d="M108 136 l4 -4 l4 4 l-4 4z M108 144 l4 -4 l4 4 l-4 4z" fill="#e3c35a"/>
          <rect x="74" y="158" width="52" height="7" rx="2" fill="#3a2c1c"/><rect x="96" y="157" width="9" height="9" rx="1.5" fill="#e3c35a"/>
        </g>
        <g class="c-head">
          <rect x="93" y="88" width="14" height="12" fill="${SKIN_DARK}"/>
          <path d="M74 70 q0 -26 26 -26 q26 0 26 26 v6 q-2 22 -26 24 q-24 -2 -26 -24z" fill="${SKIN}" stroke="${INK}" stroke-width="2.5"/>
          <ellipse cx="74" cy="76" rx="4" ry="6" fill="${SKIN}" stroke="${INK}" stroke-width="2"/><ellipse cx="126" cy="76" rx="4" ry="6" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
          <path d="M70 62 q2 -28 30 -28 q28 0 30 28 q-30 -6 -60 0z" fill="#4b5a2a" stroke="${INK}" stroke-width="2.5"/>
          <path d="M68 62 q32 -8 64 0 l2 4 q-34 -8 -68 0z" fill="#3a4620" stroke="${INK}" stroke-width="2"/>
          <path d="M96 42 l4 -4 l4 4 l-4 6z" fill="#d93a3a" stroke="${INK}" stroke-width="1.4"/>
          <path class="c-brow" d="M81 64 l14 4 M119 64 l-14 4" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
          ${eyes(73)}${blush(83)}
          <path d="M84 86 q8 -6 16 -1 q8 -5 16 1 q-6 4 -16 1 q-10 3 -16 -1z" fill="#6b4226" stroke="${INK}" stroke-width="1.6"/>
          ${mouths(93)}
        </g>`,
      arm: () => `
        <g class="c-arm-r">
          <path d="M126 108 q14 18 12 44" stroke="#5f7036" stroke-width="15" stroke-linecap="round" fill="none"/>
          <g class="c-tool">
            <path d="M136 150 l14 -10 l22 -6 v34 l-22 -6 l-14 -2z" fill="#e8e8ea" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M150 140 v20" stroke="#d93a3a" stroke-width="3"/>
            <path d="M172 134 v34" stroke="${INK}" stroke-width="2.5"/>
            <g class="c-waves" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round">
              <path d="M180 140 q6 11 0 22"/><path d="M188 134 q9 17 0 34"/></g>
          </g>
          <circle cx="138" cy="154" r="8" fill="${SKIN}" stroke="${INK}" stroke-width="2"/>
        </g>`,
    },
    cat: {
      name: 'Кот-надзиратель', word: 'ШМЯК!',
      body: () => `
        <g class="c-tail"><path d="M64 192 q-34 -6 -30 -40 q2 -14 12 -18" stroke="#8a8f9c" stroke-width="12" fill="none" stroke-linecap="round"/>
          <path d="M40 150 q4 -12 10 -14" stroke="#5d6270" stroke-width="12" fill="none" stroke-linecap="round"/></g>
        <g class="c-body">
          <path d="M62 206 q-8 -64 38 -88 q46 24 38 88z" fill="#8a8f9c" stroke="${INK}" stroke-width="2.5"/>
          <path d="M82 206 q-2 -50 18 -66 q20 16 18 66z" fill="#eef0f4"/>
          <path d="M70 160 q8 -2 12 4 M66 178 q8 -2 12 4 M130 160 q-8 -2 -12 4 M134 178 q-8 -2 -12 4" stroke="#5d6270" stroke-width="3" fill="none" stroke-linecap="round"/>
          <ellipse cx="86" cy="206" rx="12" ry="6" fill="#eef0f4" stroke="${INK}" stroke-width="2"/>
        </g>
        <g class="c-arm-l"></g>
        <g class="c-head">
          <path d="M70 58 l-4 -30 l24 16z M130 58 l4 -30 l-24 16z" fill="#8a8f9c" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M72 50 l-2 -14 l12 8z M128 50 l2 -14 l-12 8z" fill="#f2a7b5"/>
          <ellipse cx="100" cy="76" rx="34" ry="30" fill="#8a8f9c" stroke="${INK}" stroke-width="2.5"/>
          <path d="M90 50 l3 10 M100 48 v12 M110 50 l-3 10" stroke="#5d6270" stroke-width="3" stroke-linecap="round"/>
          <ellipse cx="100" cy="88" rx="16" ry="12" fill="#eef0f4"/>
          <g class="c-eyes">
            <ellipse cx="86" cy="72" rx="7" ry="7.5" fill="#cde86a" stroke="${INK}" stroke-width="2"/><ellipse cx="114" cy="72" rx="7" ry="7.5" fill="#cde86a" stroke="${INK}" stroke-width="2"/>
            <ellipse cx="86" cy="72" rx="2" ry="6" fill="${INK}"/><ellipse cx="114" cy="72" rx="2" ry="6" fill="${INK}"/>
          </g>
          <path class="c-lids" d="M78 66 q8 -3 16 0 v3 q-8 -1 -16 1z M106 66 q8 -3 16 0 v4 q-8 -2 -16 -1z" fill="#8a8f9c" stroke="${INK}" stroke-width="2"/>
          <path class="c-brow" d="M78 63 l15 4 M122 63 l-15 4" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
          ${blush(84)}
          <path d="M97 82 h6 l-3 4z" fill="#f2a7b5" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
          <path class="c-mouth c-mouth-idle" d="M93 90 q3.5 3 7 0 q3.5 3 7 0" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
          <path class="c-mouth c-mouth-open" d="M94 89 q6 -2 12 0 q-1 9 -6 9 q-5 0 -6 -9z" fill="#b2394a" stroke="${INK}" stroke-width="1.8"/>
          <path class="c-mouth c-mouth-smile" d="M92 88 q4 6 8 0 q4 6 8 0" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <g stroke="${INK}" stroke-width="1.4" opacity=".75"><path d="M84 86 l-20 -3 M84 90 l-20 3 M116 86 l20 -3 M116 90 l20 3"/></g>
        </g>
        <g class="c-cup">
          <path d="M156 186 h22 l-3 22 h-16z" fill="#f5f7fb" stroke="${INK}" stroke-width="2"/>
          <path d="M178 191 q8 0 6 7 q-2 5 -8 4" stroke="${INK}" stroke-width="2" fill="none"/>
          <path d="M162 180 q-3 -5 0 -9 M170 180 q-3 -5 0 -9" stroke="#cfd6e6" stroke-width="2" fill="none" stroke-linecap="round"/>
        </g>`,
      arm: () => `
        <g class="c-arm-r">
          <path d="M126 112 q12 18 10 42" stroke="#8a8f9c" stroke-width="16" stroke-linecap="round" fill="none"/>
          <g class="c-tool"></g>
          <ellipse cx="137" cy="156" rx="10" ry="8" fill="#eef0f4" stroke="${INK}" stroke-width="2"/>
          <path d="M132 160 v3 M137 161 v3 M142 160 v3" stroke="${INK}" stroke-width="1.5"/>
        </g>`,
    },
  };

  // ----------------------------------------------------------- анимации
  const CSS = `
  .coach-svg{overflow:visible;display:block}
  .coach-svg *{transform-box:view-box}
  .coach-svg .c-fig{transform-origin:100px 210px}
  .coach-svg .c-head{transform-origin:100px 96px}
  .coach-svg .c-arm-r{transform-origin:128px 110px}
  .coach-svg .c-arm-l{transform-origin:72px 110px}
  .coach-svg .c-tail{transform-origin:64px 192px}
  .coach-svg .c-mouth-open,.coach-svg .c-mouth-smile,.coach-svg .c-blush,.coach-svg .c-steam,.coach-svg .c-confetti,
  .coach-svg .c-question,.coach-svg .c-burst,.coach-svg .c-motion,.coach-svg .c-lash-snap,.coach-svg .c-waves{opacity:0}
  .coach-svg .c-eyes{transform-origin:100px 71px;animation:c-blink 4.2s infinite}
  .coach-svg .c-fig{animation:c-breathe 3s ease-in-out infinite}
  .coach-svg .c-tail{animation:c-tail 2.6s ease-in-out infinite}

  /* показывает пальцем: рука вперёд и «тычет» */
  .mood-point .c-arm-r{animation:c-point 1.1s ease-in-out infinite}
  .mood-point .c-mouth-idle{opacity:0}.mood-point .c-mouth-open{opacity:1}
  .mood-point .c-motion{animation:c-flash 1.1s infinite}

  /* плётка: замах над головой → удар, щелчок на конце */
  .mood-whip .c-arm-r{animation:c-whip 1.5s cubic-bezier(.5,0,.2,1) infinite}
  .mood-whip .c-lash-rest{animation:c-hide-on-snap 1.5s infinite}
  .mood-whip .c-lash-snap{animation:c-show-on-snap 1.5s infinite}
  .mood-whip .c-burst{transform-origin:178px 86px;animation:c-burst 1.5s infinite}
  .mood-whip .c-waves{animation:c-show-on-snap 1.5s infinite}
  .mood-whip .c-mouth-idle{opacity:0}.mood-whip .c-mouth-open{opacity:1}
  .mood-whip .c-fig{animation:c-lunge 1.5s infinite}
  .mood-whip .c-cup{transform-origin:178px 208px;animation:c-cup-wobble 1.5s infinite}

  /* злится: трясётся, краснеет, пар */
  .mood-angry .c-fig{animation:c-shake .35s linear infinite}
  .mood-angry .c-blush{opacity:1;animation:c-red 1s ease-in-out infinite alternate}
  .mood-angry .c-steam{opacity:1}
  .mood-angry .c-puff{animation:c-puff 1.2s ease-out infinite}
  .mood-angry .c-puff2{animation-delay:.6s}
  .mood-angry .c-brow{transform-origin:100px 62px;transform:translateY(3px)}
  .mood-angry .c-mouth-idle{opacity:0}.mood-angry .c-mouth-open{opacity:1}
  .mood-angry .c-arm-r{animation:c-fist .7s ease-in-out infinite}
  .mood-angry .c-arm-l{animation:c-fist-l .7s ease-in-out infinite}
  .mood-angry .c-cup{transform-origin:178px 208px;animation:c-cup-fall 1.4s ease-in forwards}
  .mood-angry .c-lids{transform:translateY(2px)}

  /* радуется: прыжок, руки вверх, конфетти */
  .mood-cheer .c-fig{animation:c-jump .9s cubic-bezier(.3,0,.3,1) infinite}
  .mood-cheer .c-arm-r{animation:c-arm-up .9s ease-in-out infinite}
  .mood-cheer .c-arm-l{animation:c-arm-up-l .9s ease-in-out infinite}
  .mood-cheer .c-mouth-idle{opacity:0}.mood-cheer .c-mouth-smile{opacity:1}
  .mood-cheer .c-blush{opacity:.8}
  .mood-cheer .c-confetti{opacity:1}
  .mood-cheer .c-confetti rect{animation:c-fall 2s linear infinite}
  .mood-cheer .c-lids{transform:translateY(-4px)}
  .mood-cheer .c-shadow{animation:c-shadow .9s cubic-bezier(.3,0,.3,1) infinite}

  /* спрашивает: наклон головы, «?» */
  .mood-ask .c-head{animation:c-tilt 2.4s ease-in-out infinite}
  .mood-ask .c-question{opacity:1;transform-origin:160px 36px;animation:c-pop 2.4s ease-in-out infinite}
  .mood-ask .c-arm-r{animation:c-wave 2.4s ease-in-out infinite}

  @keyframes c-blink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
  @keyframes c-breathe{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px) scaleY(1.01)}}
  @keyframes c-tail{0%,100%{transform:rotate(0)}50%{transform:rotate(-12deg)}}
  @keyframes c-point{0%,100%{transform:rotate(-78deg)}45%{transform:rotate(-86deg) translateX(6px)}60%{transform:rotate(-78deg)}}
  @keyframes c-flash{0%,40%{opacity:0}55%{opacity:.8}80%,100%{opacity:0}}
  @keyframes c-whip{0%{transform:rotate(-20deg)}30%{transform:rotate(-168deg)}46%{transform:rotate(-172deg)}58%{transform:rotate(-58deg)}66%{transform:rotate(-70deg)}100%{transform:rotate(-20deg)}}
  @keyframes c-hide-on-snap{0%,52%{opacity:1}56%,76%{opacity:0}80%,100%{opacity:1}}
  @keyframes c-show-on-snap{0%,52%{opacity:0}56%,76%{opacity:1}80%,100%{opacity:0}}
  @keyframes c-burst{0%,54%{opacity:0;transform:scale(.2) rotate(-20deg)}60%{opacity:1;transform:scale(1.15) rotate(4deg)}72%{opacity:1;transform:scale(1) rotate(0)}84%,100%{opacity:0;transform:scale(.9)}}
  @keyframes c-lunge{0%,46%,100%{transform:translateX(0)}58%{transform:translateX(5px) rotate(2deg)}70%{transform:translateX(0)}}
  @keyframes c-cup-wobble{0%,54%,100%{transform:rotate(0)}60%{transform:rotate(12deg)}68%{transform:rotate(-6deg)}76%{transform:rotate(3deg)}}
  @keyframes c-cup-fall{0%{transform:rotate(0)}30%{transform:rotate(25deg)}100%{transform:translate(24px,40px) rotate(110deg);opacity:0}}
  @keyframes c-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-3px) rotate(-1deg)}75%{transform:translateX(3px) rotate(1deg)}}
  @keyframes c-red{from{opacity:.6}to{opacity:1}}
  @keyframes c-puff{0%{transform:translateY(0) scale(.8);opacity:0}30%{opacity:1}100%{transform:translateY(-22px) scale(1.3);opacity:0}}
  @keyframes c-fist{0%,100%{transform:rotate(-120deg)}50%{transform:rotate(-140deg)}}
  @keyframes c-fist-l{0%,100%{transform:rotate(20deg)}50%{transform:rotate(30deg)}}
  @keyframes c-jump{0%,100%{transform:translateY(0) scale(1.03,.96)}15%{transform:translateY(0) scale(1)}50%{transform:translateY(-16px) scale(.98,1.03)}85%{transform:translateY(0) scale(1)}}
  @keyframes c-shadow{0%,100%{transform:scaleX(1);opacity:.22}50%{transform:scaleX(.7);opacity:.1}}
  @keyframes c-arm-up{0%,100%{transform:rotate(-122deg)}50%{transform:rotate(-142deg)}}
  @keyframes c-arm-up-l{0%,100%{transform:rotate(122deg)}50%{transform:rotate(142deg)}}
  @keyframes c-fall{0%{transform:translateY(-10px) rotate(0)}100%{transform:translateY(230px) rotate(540deg)}}
  @keyframes c-tilt{0%,100%{transform:rotate(0)}30%,70%{transform:rotate(-9deg)}}
  @keyframes c-pop{0%,100%{transform:scale(1)}15%{transform:scale(1.15)}30%{transform:scale(1)}}
  @keyframes c-wave{0%,100%{transform:rotate(-30deg)}50%{transform:rotate(-45deg)}}
  /* добрый наставник не машет указкой над головой — постукивает ею */
  .coach-mentor.mood-whip .c-arm-r{animation:c-tap .75s ease-in-out infinite}
  .coach-mentor.mood-angry .c-arm-r{animation:c-tap .45s ease-in-out infinite}
  @keyframes c-tap{0%,100%{transform:rotate(-35deg)}50%{transform:rotate(-72deg)}}
  .coach-svg.mood-cheer .c-confetti rect{transform-box:fill-box;transform-origin:center}
  @media (prefers-reduced-motion: reduce){.coach-svg *{animation-duration:0s!important;animation-iteration-count:1!important}}
  `;

  function injectCSS() {
    if (document.getElementById('coach-art-css')) return;
    const style = document.createElement('style');
    style.id = 'coach-art-css';
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function svg(id, mood = 'idle') {
    const c = CHARACTERS[id] || CHARACTERS.trainer;
    return `<svg class="coach-svg coach-${id in CHARACTERS ? id : 'trainer'} mood-${mood}" viewBox="0 0 200 220" role="img" aria-label="${c.name}">
      ${shadow()}
      <g class="c-fig">${c.body()}${c.arm()}</g>
      ${steam(id === 'cat' ? 46 : 52)}${lines()}${burst(c.word, id === 'sergeant' ? '#ff9f43' : '#ffcf3f')}${question()}${confetti()}
    </svg>`;
  }

  function mount(el, id, mood = 'idle') {
    injectCSS();
    el.innerHTML = svg(id, mood);
    el.dataset.character = id;
    return el.firstElementChild;
  }

  function mood(el, value) {
    const node = el.querySelector('.coach-svg');
    if (!node) return;
    node.classList.remove(...[...node.classList].filter(c => c.startsWith('mood-')));
    void node.getBoundingClientRect();           // перезапустить анимации
    node.classList.add('mood-' + (value || 'idle'));
  }

  window.CoachArt = { svg, mount, mood, injectCSS, names: Object.fromEntries(Object.entries(CHARACTERS).map(([k, v]) => [k, v.name])),
    moods: ['idle', 'point', 'whip', 'angry', 'cheer', 'ask'] };
})();
