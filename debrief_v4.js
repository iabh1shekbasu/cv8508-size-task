/* SHADE Visual Perception Study v4.1 - Debrief, Synthetic Demo & Results Card
 * Read-only model numbers come strictly from window.MODEL_BENCHMARKS_V4 (baked from
 * shade-depth results/exp2_corridors_and_ladder.json and results/survey_v4_model_benchmarks_p2_24.json).
 * Displays ONLY this participant's own data plus AI model benchmarks. Never includes participant name.
 */
(function () {
  'use strict';

  const STAGE_INFO = [
    { key: 'blank',     name: 'Blank',                   short: 'Blank',            bg: 'bg_blank.png',          clue: 'No depth clues at all.' },
    { key: 'scrambled', name: 'Scrambled',               short: 'Scrambled',        bg: 'bg_scr_01_oak.jpg',     clue: 'Same colours, no structure.' },
    { key: 'ponzo',     name: 'Converging lines (Ponzo)',short: 'Converging lines', bg: 'bg_ponzo_01_rails.png', clue: '2D perspective lines only.' },
    { key: 'wire',      name: 'Wireframe corridor',      short: 'Wireframe',        bg: 'bg_wire_02_hall.png',   clue: '3D edges.' },
    { key: 'clay',      name: 'Clay corridor',           short: 'Clay corridor',    bg: 'bg_clay_01_hall.jpg',   clue: '3D shape with shading.' },
    { key: 'pbr',       name: 'Realistic room',          short: 'Realistic room',   bg: 'bg_pbr_01_oak.jpg',     clue: 'Real materials and lighting.' }
  ];

  const COLORS = {
    noShadow: '#2563eb',
    noShadowSoft: '#dbeafe',
    shadow: '#ea580c',
    shadowSoft: '#ffedd5',
    aiDark: '#475569',
    aiLight: '#94a3b8',
    truth: '#15803d',
    ink: '#1e293b',
    muted: '#526071',
    grid: '#e2e8f0'
  };

  function gmean(arr) {
    if (!arr || !arr.length) return NaN;
    let sum = 0;
    for (let i = 0; i < arr.length; i++) sum += Math.log(arr[i]);
    return Math.exp(sum / arr.length);
  }

  function pctOfTruth(r, rGt) {
    return ((r - 1.0) / (rGt - 1.0)) * 100.0;
  }

  function rInt(x) {
    return Number.isFinite(x) ? Math.round(x) : 0;
  }

  function fmtPct(x) {
    return Number.isFinite(x) ? (Math.round(x) + '%') : 'N/A';
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function capFirst(s) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
  }

  // Deterministic synthetic session strictly for ?debrief_demo=1 preview (never real participant data!)
  function buildSyntheticDemoSession(design) {
    const D1 = design.part1;
    const D2 = design.part2;
    const R_GT = D1.R_GT;

    // Realistic synthetic human profile (% of truth targets per condition)
    const targetPct = {
      'blank|sphere': 1,
      'blank|sphere_shadow': 3,
      'scrambled|sphere': -2,
      'scrambled|sphere_shadow': 2,
      'ponzo|sphere': 16,
      'ponzo|sphere_shadow': 22,
      'wire|sphere': 24,
      'wire|sphere_shadow': 31,
      'clay|sphere': 30,
      'clay|sphere_shadow': 41,
      'pbr|sphere': 28,
      'pbr|sphere_shadow': 46
    };
    const offsets = [-0.025, 0.025, -0.015, 0.015];
    const p1Trials = [];
    let idx = 0;
    let sidx = 1;

    D1.practice.forEach((c, i) => {
      const sf = Number((c.far_scale * (i === 0 ? 1.02 : 0.99)).toFixed(5));
      p1Trials.push({
        idx: idx++, scored_idx: null, cond: c.cond, level: c.level, target: c.target, rep: c.rep, bg: c.bg,
        practice: true, is_catch: false, far_scale: c.far_scale,
        start_side: i % 2 === 0 ? 'above' : 'below', s_start: Number((c.far_scale * (i % 2 === 0 ? 1.32 : 0.74)).toFixed(4)),
        s_final: sf, pse: Number((sf / c.far_scale).toFixed(5)), catch_failed: false, n_keys: 8, rt_ms: 4200
      });
    });

    D1.conditions.forEach((c, i) => {
      const baseR = 1.0 + (targetPct[c.cond] / 100.0) * (R_GT - 1.0);
      const jitter = 1.0 + offsets[i % offsets.length];
      const pse = baseR * jitter;
      const sf = Number((c.far_scale * pse).toFixed(5));
      const side = i < 15 ? 'above' : 'below';
      p1Trials.push({
        idx: idx++, scored_idx: sidx++, cond: c.cond, level: c.level, target: c.target, rep: c.rep, bg: c.bg,
        practice: false, is_catch: false, far_scale: c.far_scale,
        start_side: side, s_start: Number((c.far_scale * (side === 'above' ? 1.34 : 0.73)).toFixed(4)),
        s_final: sf, pse: Number((sf / c.far_scale).toFixed(5)), catch_failed: false, n_keys: 11, rt_ms: 5100
      });
    });

    const catchMults = [1.02, 0.98, 1.03];
    D1.catch.forEach((c, i) => {
      const sf = Number((c.far_scale * catchMults[i]).toFixed(5));
      const pse = sf / c.far_scale;
      const fail = Math.abs(Math.log(pse)) > D1.catch_fail_log_tol;
      p1Trials.push({
        idx: idx++, scored_idx: sidx++, cond: c.cond, level: c.level, target: c.target, rep: c.rep, bg: c.bg,
        practice: false, is_catch: true, far_scale: c.far_scale,
        start_side: i % 2 === 0 ? 'above' : 'below', s_start: Number((c.far_scale * (i % 2 === 0 ? 1.30 : 0.75)).toFixed(4)),
        s_final: sf, pse: Number(pse.toFixed(5)), catch_failed: fail, n_keys: 9, rt_ms: 3600
      });
    });

    const p1Data = {
      meta: {
        participant_id: 'DEMO_SYNTH01',
        version: D1.version,
        seed: 20261203,
        instr: 'apparent',
        calibration_status: 'done',
        calibration_slider_moved: true,
        px_per_mm: 3.7734,
        default_px_per_mm: 3.7734,
        stim_mm_requested: 160,
        stim_css_px: 604,
        stim_mm_actual: 160,
        viewing_distance_cm: 57,
        screen: [1440, 900],
        window: [1440, 900],
        dpr: 2,
        ua: 'SyntheticDemo/1.0',
        started: '2026-12-03T12:00:00.000Z',
        finished: '2026-12-03T12:06:10.000Z',
        R_GT: R_GT
      },
      demographics: { device_type: 'laptop', normal_or_corrected_vision: 'yes', age_range: '25-34' },
      catch_summary: { n_catch: 3, n_failed: 0, flagged: false },
      trials: p1Trials
    };

    // Part 2 synthetic responses:
    // - Practice: both correct
    // - Cam A nadir (4 pairs): 4/4 top correct, 0/4 bottom correct (4/4 flipped!)
    // - Cam B oblique (8 pairs): 7/8 top correct, 3/8 bottom correct (5 of 8 flipped, fooled on 5/8 bottom -> 9/12 bottom fooled overall!)
    // - Catch: 2/2 correct
    const camBTopMiss = new Set(['R017']);
    const camBBotCorrect = new Set(['R009', 'R013', 'R018']);
    const p2Trials = [];
    let p2i = 0;
    let p2s = 1;

    D2.practice.forEach(t => {
      p2Trials.push({
        idx: p2i++, scored_idx: null,
        trial_id: t.trial_id, pair_id: t.pair_id, scene_id: t.scene_id,
        material: t.material, shape: t.shape, camera: t.camera,
        az_deg: t.az_deg, rot_deg: t.rot_deg, eff_image_light: t.eff_image_light,
        true_polarity: t.true_polarity, is_practice: true, is_catch: false,
        response: t.true_polarity, correct: true, rt_ms: 1950
      });
    });

    D2.trials.forEach(t => {
      let ok = true;
      if (t.camera === 'camA_nadir') {
        ok = (t.eff_image_light === 'top');
      } else {
        if (t.eff_image_light === 'top') ok = !camBTopMiss.has(t.trial_id);
        else ok = camBBotCorrect.has(t.trial_id);
      }
      const resp = ok ? t.true_polarity : (t.true_polarity === 'bump' ? 'dent' : 'bump');
      p2Trials.push({
        idx: p2i++, scored_idx: p2s++,
        trial_id: t.trial_id, pair_id: t.pair_id, scene_id: t.scene_id,
        material: t.material, shape: t.shape, camera: t.camera,
        az_deg: t.az_deg, rot_deg: t.rot_deg, eff_image_light: t.eff_image_light,
        true_polarity: t.true_polarity, is_practice: false, is_catch: false,
        response: resp, correct: ok, rt_ms: t.eff_image_light === 'top' ? 1420 : 2180
      });
    });

    D2.catch.forEach(t => {
      p2Trials.push({
        idx: p2i++, scored_idx: p2s++,
        trial_id: t.trial_id, pair_id: t.pair_id, scene_id: t.scene_id,
        material: t.material, shape: t.shape, camera: t.camera,
        az_deg: t.az_deg, rot_deg: t.rot_deg, eff_image_light: t.eff_image_light,
        true_polarity: t.true_polarity, is_practice: false, is_catch: true,
        response: t.true_polarity, correct: true, rt_ms: 1180
      });
    });

    const p2Data = {
      meta: {
        participant_id: 'DEMO_SYNTH01',
        version: D2.version,
        seed: 20261203,
        instr_repeated: false,
        started: '2026-12-03T12:06:30.000Z',
        finished: '2026-12-03T12:08:25.000Z'
      },
      catch_summary: { n_catch: 2, n_failed: 0, flagged: false },
      trials: p2Trials
    };

    return { p1Data, p2Data };
  }

  // Exact independent statistics used across all debrief sections and PNG summary card
  function computeMetrics(p1Data, p2Data, design, bench) {
    const R_GT = Number(p1Data && p1Data.meta && p1Data.meta.R_GT) || (design ? design.part1.R_GT : 1.9016);
    const p1All = (p1Data && p1Data.trials) ? p1Data.trials : [];
    const p1Main = p1All.filter(t => !t.practice && !t.is_catch && (t.s_final / t.far_scale) > 0);
    const p1Catch = p1All.filter(t => t.is_catch);

    const p1Stages = STAGE_INFO.map(st => {
      const noR = p1Main.filter(t => t.cond === st.key + '|sphere').map(t => t.s_final / t.far_scale);
      const shR = p1Main.filter(t => t.cond === st.key + '|sphere_shadow').map(t => t.s_final / t.far_scale);
      const rNo = gmean(noR);
      const rSh = gmean(shR);
      const noPct = Number.isFinite(rNo) ? pctOfTruth(rNo, R_GT) : NaN;
      const shPct = Number.isFinite(rSh) ? pctOfTruth(rSh, R_GT) : NaN;
      return {
        key: st.key, name: st.name, short: st.short, bg: st.bg, clue: st.clue,
        n_noshadow: noR.length, n_shadow: shR.length,
        R_noshadow: rNo, R_shadow: rSh,
        noshadow_pct: noPct, shadow_pct: shPct,
        delta_pct: (Number.isFinite(shPct) && Number.isFinite(noPct)) ? (shPct - noPct) : NaN
      };
    });
    const byStage = {};
    p1Stages.forEach(s => { byStage[s.key] = s; });

    const ctrlR = gmean(p1Main.filter(t => t.level === 'blank' || t.level === 'scrambled').map(t => t.s_final / t.far_scale));
    const ctrlPct = Number.isFinite(ctrlR) ? pctOfTruth(ctrlR, R_GT) : NaN;

    const validStages = p1Stages.filter(s => Number.isFinite(s.delta_pct));
    const nShadowInc = validStages.filter(s => s.shadow_pct > s.noshadow_pct).length;
    let biggestJump = validStages[0] || p1Stages[0];
    validStages.forEach(s => { if (s.delta_pct > biggestJump.delta_pct) biggestJump = s; });
    let strongestStage = p1Stages[0];
    let strongestVal = -Infinity;
    p1Stages.forEach(s => {
      const mx = Math.max(Number.isFinite(s.noshadow_pct) ? s.noshadow_pct : -Infinity, Number.isFinite(s.shadow_pct) ? s.shadow_pct : -Infinity);
      if (mx > strongestVal) { strongestVal = mx; strongestStage = s; }
    });

    const p1CatchOrder = ['catch|blank_eq', 'catch|blank_big', 'catch|blank_small'];
    const p1CatchLabels = {
      'catch|blank_eq': 'Blank grey: same size (1.00x)',
      'catch|blank_big': 'Blank grey: upper ball bigger (1.35x)',
      'catch|blank_small': 'Blank grey: upper ball smaller (0.72x)'
    };
    const p1CatchRows = p1Catch.slice().sort((a, b) => p1CatchOrder.indexOf(a.cond) - p1CatchOrder.indexOf(b.cond)).map(t => ({
      cond: t.cond,
      label: p1CatchLabels[t.cond] || t.cond,
      far_scale: t.far_scale,
      s_final: t.s_final,
      pse: t.s_final / t.far_scale,
      passed: !t.catch_failed
    }));
    const p1CatchPassed = p1CatchRows.filter(c => c.passed).length;

    // Part 2 metrics
    const p2All = (p2Data && p2Data.trials) ? p2Data.trials : [];
    const p2Main = p2All.filter(t => !t.is_practice && !t.is_catch);
    const p2Catch = p2All.filter(t => t.is_catch);
    const p2CatchPassed = p2Catch.filter(t => t.correct).length;

    const topTrials = p2Main.filter(t => t.eff_image_light === 'top');
    const botTrials = p2Main.filter(t => t.eff_image_light === 'bottom');
    const topCorrect = topTrials.filter(t => t.correct).length;
    const botCorrect = botTrials.filter(t => t.correct).length;
    const botFooled = botTrials.length - botCorrect;
    const topAccPct = topTrials.length ? (100.0 * topCorrect / topTrials.length) : NaN;
    const botAccPct = botTrials.length ? (100.0 * botCorrect / botTrials.length) : NaN;

    const camATrials = p2Main.filter(t => t.camera === 'camA_nadir');
    const camBTrials = p2Main.filter(t => t.camera === 'camB_oblique');
    const camAAccPct = camATrials.length ? (100.0 * camATrials.filter(t => t.correct).length / camATrials.length) : NaN;
    const camBAccPct = camBTrials.length ? (100.0 * camBTrials.filter(t => t.correct).length / camBTrials.length) : NaN;

    // Build lookup from trial_id -> file using design_v4.json
    const fileByTrialId = {};
    if (design && design.part2 && design.part2.trials) {
      design.part2.trials.forEach(t => { fileByTrialId[t.trial_id] = t.file; });
    }

    // Group into exact 180-deg rotation pairs
    const pairMap = {};
    p2Main.forEach(t => {
      if (!pairMap[t.pair_id]) pairMap[t.pair_id] = { pair_id: t.pair_id, camera: t.camera, scene_id: t.scene_id, material: t.material, shape: t.shape, true_polarity: t.true_polarity };
      const copy = Object.assign({ file: t.file || fileByTrialId[t.trial_id] || '' }, t);
      if (Number(t.rot_deg) === 0) pairMap[t.pair_id].t0 = copy;
      else if (Number(t.rot_deg) === 180) pairMap[t.pair_id].t180 = copy;
    });
    const allPairs = Object.values(pairMap).filter(p => p.t0 && p.t180).map(p => {
      p.flipped = (p.t0.response !== p.t180.response);
      return p;
    });
    const camAPairs = allPairs.filter(p => p.camera === 'camA_nadir');
    const camBPairs = allPairs.filter(p => p.camera === 'camB_oblique');
    const camAFlips = camAPairs.filter(p => p.flipped).length;
    const camBFlips = camBPairs.filter(p => p.flipped).length;
    const totalFlips = camAFlips + camBFlips;
    const camAFlipPct = camAPairs.length ? (100.0 * camAFlips / camAPairs.length) : NaN;
    const camBFlipPct = camBPairs.length ? (100.0 * camBFlips / camBPairs.length) : NaN;
    const totalFlipPct = allPairs.length ? (100.0 * totalFlips / allPairs.length) : NaN;

    // Choose best scored upside-down pair to showcase in Section E (prefer flipped Cam A nadir, else flipped Cam B, else first Cam A)
    let showcasePair = camAPairs.find(p => p.flipped) || camBPairs.find(p => p.flipped) || camAPairs[0] || allPairs[0] || null;
    // Choose a real Part 2 thumbnail for Section B (prefer an upright top-lit angled photo)
    const p2ThumbTrial = p2Main.find(t => t.camera === 'camB_oblique' && Number(t.rot_deg) === 0 && t.eff_image_light === 'top') || p2Main[0] || null;
    const p2ThumbFile = p2ThumbTrial ? (p2ThumbTrial.file || fileByTrialId[p2ThumbTrial.trial_id] || '') : '';

    return {
      participant_id: (p1Data && p1Data.meta && p1Data.meta.participant_id) || 'UNKNOWN',
      R_GT,
      counts: {
        p1_total: p1All.length,
        p1_scored: p1Main.length,
        p2_scored_and_catch: p2All.filter(t => !t.is_practice).length,
        p2_main: p2Main.length,
        p2_total: p2All.length
      },
      checks: {
        p1_passed: p1CatchPassed,
        p1_total: p1CatchRows.length,
        p2_passed: p2CatchPassed,
        p2_total: p2Catch.length,
        total_passed: p1CatchPassed + p2CatchPassed,
        total_checks: p1CatchRows.length + p2Catch.length
      },
      p1: {
        stages: p1Stages,
        byStage,
        ctrl_pct: ctrlPct,
        pbr_shadow_pct: byStage.pbr ? byStage.pbr.shadow_pct : NaN,
        pbr_noshadow_pct: byStage.pbr ? byStage.pbr.noshadow_pct : NaN,
        ponzo_noshadow_pct: byStage.ponzo ? byStage.ponzo.noshadow_pct : NaN,
        n_shadow_increased: nShadowInc,
        n_stages_valid: validStages.length,
        biggest_jump: biggestJump,
        strongest_stage: strongestStage,
        strongest_val: strongestVal,
        catch_rows: p1CatchRows
      },
      p2: {
        top_correct: topCorrect, top_total: topTrials.length, top_acc_pct: topAccPct,
        bot_correct: botCorrect, bot_total: botTrials.length, bot_acc_pct: botAccPct,
        bot_fooled: botFooled,
        camA_acc_pct: camAAccPct, camB_acc_pct: camBAccPct,
        camA_flips: camAFlips, camA_pairs: camAPairs.length, camA_flip_pct: camAFlipPct,
        camB_flips: camBFlips, camB_pairs: camBPairs.length, camB_flip_pct: camBFlipPct,
        total_flips: totalFlips, total_pairs: allPairs.length, total_flip_pct: totalFlipPct,
        showcase_pair: showcasePair,
        thumb_file: p2ThumbFile
      },
      bench: bench || null
    };
  }

  // Rule-based plain sentences for Section D (never hardcoded)
  function buildPart1Insights(m) {
    const out = [];
    const ctrlR = Math.round(m.p1.ctrl_pct);
    if (Number.isFinite(m.p1.ctrl_pct)) {
      if (Math.abs(m.p1.ctrl_pct) <= 12) {
        out.push('On the blank and scrambled pictures your average was ' + ctrlR + '%, right near 0%: as expected, no depth clues means no depth illusion.');
      } else if (m.p1.ctrl_pct > 12) {
        out.push('On the blank and scrambled pictures your average was ' + ctrlR + '% (a little above 0%, which can happen if the lower ball was left slightly bigger by habit).');
      } else {
        out.push('On the blank and scrambled pictures your average was ' + ctrlR + '% (slightly below 0%, meaning you tended to make the lower ball a touch smaller when there were no depth clues).');
      }
    }

    const nInc = m.p1.n_shadow_increased;
    const nTot = m.p1.n_stages_valid;
    if (nInc >= 4) {
      out.push('Adding a contact shadow increased the depth you saw in ' + nInc + ' of the ' + nTot + ' backgrounds.');
    } else if (nInc >= 1) {
      out.push('Adding a contact shadow increased the depth you saw in ' + nInc + ' of the ' + nTot + ' backgrounds, while on the other backgrounds both versions looked fairly similar to you.');
    } else {
      out.push('Adding a contact shadow did not push your size judgments higher in this session (0 of ' + nTot + ' backgrounds increased).');
    }

    const bj = m.p1.biggest_jump;
    if (bj && Number.isFinite(bj.delta_pct) && bj.delta_pct >= 5) {
      out.push('Your biggest jump from adding a shadow was in ' + bj.name + ', rising from ' + rInt(bj.noshadow_pct) + '% without a shadow to ' + rInt(bj.shadow_pct) + '% with a shadow.');
    } else if (m.p1.strongest_stage && Number.isFinite(m.p1.strongest_val)) {
      out.push('Your strongest depth effect overall appeared in ' + m.p1.strongest_stage.name + ', reaching ' + rInt(m.p1.strongest_val) + '% of the true 3D depth.');
    }

    out.push('Most people see only part of the true depth in a picture, because the screen itself is flat. That is completely normal.');
    return out;
  }

  // Rule-based plain sentences for Section F (never hardcoded)
  function buildPart2Insights(m) {
    const out = [];
    const topP = rInt(m.p2.top_acc_pct);
    const botP = rInt(m.p2.bot_acc_pct);
    const fooled = m.p2.bot_fooled;
    const botN = m.p2.bot_total;

    if (m.p2.bot_acc_pct <= 50 && (m.p2.top_acc_pct - m.p2.bot_acc_pct) >= 15) {
      out.push('When light came from below you were fooled most of the time (' + fooled + ' of ' + botN + ' photos, vs ' + topP + '% correct when lit from above). That is the classic illusion, and almost everyone shows it.');
    } else if ((m.p2.top_acc_pct - m.p2.bot_acc_pct) >= 10) {
      out.push('Light from below still tripped you up more often than light from above (' + botP + '% correct vs ' + topP + '% from above, fooled in ' + fooled + ' of ' + botN + ' bottom-lit photos).');
    } else if (m.p2.bot_acc_pct >= 75) {
      out.push('You resisted the light-from-above illusion unusually well, getting ' + botP + '% correct even when light came from below (fooled in only ' + fooled + ' of ' + botN + ' photos).');
    } else {
      out.push('Your accuracy was similar for light from above (' + topP + '%) and light from below (' + botP + '%, fooled in ' + fooled + ' of ' + botN + ' bottom-lit photos).');
    }

    const fA = rInt(m.p2.camA_flip_pct);
    const fB = rInt(m.p2.camB_flip_pct);
    if (m.p2.camA_flip_pct - m.p2.camB_flip_pct >= 10) {
      out.push('The angled view helped you: you changed your answer less often from an angle (' + m.p2.camB_flips + ' of ' + m.p2.camB_pairs + ' pairs, ' + fB + '%) than from directly above (' + m.p2.camA_flips + ' of ' + m.p2.camA_pairs + ' pairs, ' + fA + '%).');
    } else if (m.p2.camB_flip_pct - m.p2.camA_flip_pct >= 10) {
      out.push('Interestingly, you changed your answer slightly more often in the angled view (' + fB + '%) than from directly above (' + fA + '%).');
    } else {
      out.push('You changed your answer at a similar rate from directly above (' + fA + '%) and from an angle (' + fB + '%).');
    }

    out.push('On the 2 easy mud-crater check photos, you passed ' + m.checks.p2_passed + ' of ' + m.checks.p2_total + '.');
    return out;
  }

  // Rule-based plain comparison sentences for Section G ("similar" = within 10 percentage points; never hardcoded)
  function buildComparisonInsights(m) {
    if (!m.bench) return [];
    const out = [];
    const aiP1 = m.bench.part1.mean_4models;
    const aiP2 = m.bench.part2.passing_mean;

    // 1. Realistic room without shadow
    const uNo = m.p1.pbr_noshadow_pct;
    const aNo = aiP1.pbr.noshadow_pct;
    if (Number.isFinite(uNo)) {
      const diff = uNo - aNo;
      if (Math.abs(diff) <= 10) {
        out.push('Without a shadow in the realistic room, you and the models saw a similar amount of depth (' + rInt(uNo) + '% vs ' + rInt(aNo) + '%).');
      } else if (diff > 10) {
        out.push('Without a shadow in the realistic room, you saw more depth than the models (' + rInt(uNo) + '% vs ' + rInt(aNo) + '%).');
      } else {
        out.push('Without a shadow in the realistic room, the models saw more depth than you (' + rInt(aNo) + '% vs ' + rInt(uNo) + '%).');
      }
    }

    // 2. Realistic room with shadow
    const uSh = m.p1.pbr_shadow_pct;
    const aSh = aiP1.pbr.shadow_pct;
    if (Number.isFinite(uSh)) {
      const diff = aSh - uSh;
      if (diff > 10) {
        out.push('With a contact shadow, the models jumped much higher than you (' + rInt(aSh) + '% vs ' + rInt(uSh) + '%): they lean on the shadow far more than people do.');
      } else if (Math.abs(diff) <= 10) {
        out.push('With a contact shadow in the realistic room, you and the models saw a similar amount of depth (' + rInt(uSh) + '% vs ' + rInt(aSh) + '%).');
      } else {
        out.push('With a contact shadow in the realistic room, you saw even more depth than the 4-model average (' + rInt(uSh) + '% vs ' + rInt(aSh) + '%).');
      }
    }

    // 3. Converging lines (Ponzo) without shadow
    const uPon = m.p1.ponzo_noshadow_pct;
    const aPon = aiP1.ponzo.noshadow_pct;
    if (Number.isFinite(uPon)) {
      if (uPon >= 10 && Math.abs(aPon) < 10) {
        out.push('From converging lines alone you saw some depth (' + rInt(uPon) + '%); the models saw almost none (' + rInt(aPon) + '%).');
      } else if (Math.abs(uPon - aPon) <= 10) {
        out.push('From converging lines alone without a shadow, both you (' + rInt(uPon) + '%) and the models (' + rInt(aPon) + '%) saw little depth.');
      } else {
        out.push('From converging lines alone without a shadow, your score was ' + rInt(uPon) + '% compared to ' + rInt(aPon) + '% for the models.');
      }
    }

    // 4. Part 2 light from below & angled rescue
    const uTop = m.p2.top_acc_pct, uBot = m.p2.bot_acc_pct;
    const aTop = aiP2.top_acc_pct, aBot = aiP2.bottom_acc_pct;
    const uFooledMore = (uTop - uBot) >= 10;
    const uAngledHelped = (m.p2.camB_acc_pct >= m.p2.camA_acc_pct) || (m.p2.camB_flip_pct < m.p2.camA_flip_pct);
    if (uFooledMore && uAngledHelped) {
      out.push('Like you, most models were fooled when light came from below (' + rInt(aBot) + '% correct vs ' + rInt(aTop) + '% from above), and did better from an angle.');
    } else if (uFooledMore) {
      out.push('Like you, most models lost accuracy when light came from below (' + rInt(aBot) + '% vs ' + rInt(aTop) + '% from above), and the angled view helped the models recover.');
    } else {
      out.push('Unlike your relatively steady scores across light directions, the ' + aiP2.n_passing + ' sphere-passing models dropped from ' + rInt(aTop) + '% when lit from above to ' + rInt(aBot) + '% when lit from below.');
    }

    // 5. Directly above flip rate
    const uFlipA = m.p2.camA_flip_pct;
    const aFlipA = aiP2.camA_flip_pct;
    if (Number.isFinite(uFlipA)) {
      const diff = uFlipA - aFlipA;
      if (diff > 10) {
        out.push('From directly above, you followed the light-from-above rule more strictly than the models (' + rInt(uFlipA) + '% flips vs ' + rInt(aFlipA) + '%).');
      } else if (Math.abs(diff) <= 10) {
        out.push('From directly above, you and the models flipped at a similar rate when photos were turned upside down (' + rInt(uFlipA) + '% vs ' + rInt(aFlipA) + '%).');
      } else {
        out.push('From directly above, you flipped less often than the average model (' + rInt(uFlipA) + '% vs ' + rInt(aFlipA) + '%).');
      }
    }

    return out;
  }

  // Inline SVG side-view corridor diagram for Section C
  function buildCorridorDiagramSvg() {
    return (
      '<svg class="svg-diagram" viewBox="0 0 720 235" role="img" aria-label="Side view of the 3D corridor showing why two equal screen sizes imply a larger far ball">' +
      '<defs>' +
      '  <linearGradient id="floorGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#e2e8f0"/><stop offset="100%" stop-color="#cbd5e1"/></linearGradient>' +
      '  <radialGradient id="ballGrad" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#f8fafc"/><stop offset="65%" stop-color="#94a3b8"/><stop offset="100%" stop-color="#475569"/></radialGradient>' +
      '</defs>' +
      '<rect x="0" y="0" width="720" height="235" rx="12" fill="#f8fafc" stroke="#dbe3ee"/>' +
      // Floor line
      '<rect x="195" y="178" width="490" height="16" rx="3" fill="url(#floorGrad)"/>' +
      '<line x1="195" y1="178" x2="685" y2="178" stroke="#64748b" stroke-width="2"/>' +
      '<text x="488" y="190" text-anchor="middle" font-size="10.5" fill="#475569" font-weight="700">Corridor floor (3D scene)</text>' +
      // Camera / eye on left
      '<circle cx="48" cy="116" r="14" fill="#ffffff" stroke="#1e293b" stroke-width="2.2"/>' +
      '<circle cx="53" cy="116" r="5.5" fill="#2563eb"/>' +
      '<text x="48" y="147" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">Your eye</text>' +
      // Screen plane
      '<line x1="185" y1="32" x2="185" y2="196" stroke="#2563eb" stroke-width="3"/>' +
      '<text x="185" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#1d4ed8">Flat screen</text>' +
      // Projection rays to NEAR ball
      '<polygon points="48,116 365,134 365,176" fill="#2563eb" fill-opacity="0.10"/>' +
      '<line x1="48" y1="116" x2="365" y2="134" stroke="#2563eb" stroke-width="1.3" stroke-dasharray="4 3"/>' +
      '<line x1="48" y1="116" x2="365" y2="176" stroke="#2563eb" stroke-width="1.3" stroke-dasharray="4 3"/>' +
      // Projection rays to FAR ball (1.9x farther!)
      '<polygon points="48,116 610,92 610,174" fill="#ea580c" fill-opacity="0.10"/>' +
      '<line x1="48" y1="116" x2="610" y2="92" stroke="#ea580c" stroke-width="1.3" stroke-dasharray="4 3"/>' +
      '<line x1="48" y1="116" x2="610" y2="174" stroke="#ea580c" stroke-width="1.3" stroke-dasharray="4 3"/>' +
      // Equal-height image bars on the flat screen (x=185)
      '<rect x="180" y="106" width="10" height="19" rx="2" fill="#ea580c"/>' +
      '<rect x="180" y="128" width="10" height="19" rx="2" fill="#2563eb"/>' +
      // Crisp pill label above the rays so rays never cross text
      '<rect x="86" y="54" width="90" height="34" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>' +
      '<text x="131" y="68" text-anchor="middle" font-size="10.5" font-weight="700" fill="#c2410c">Equal size</text>' +
      '<text x="131" y="82" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1d4ed8">on screen</text>' +
      '<line x1="176" y1="74" x2="184" y2="104" stroke="#94a3b8" stroke-width="1"/>' +
      // Contact shadows under both balls
      '<ellipse cx="365" cy="178" rx="22" ry="4.5" fill="#1e293b" fill-opacity="0.45"/>' +
      '<ellipse cx="610" cy="178" rx="40" ry="6" fill="#1e293b" fill-opacity="0.45"/>' +
      // Near ball
      '<circle cx="365" cy="154" r="22" fill="url(#ballGrad)" stroke="#334155" stroke-width="1.5"/>' +
      '<text x="365" y="118" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">Near ball</text>' +
      '<text x="365" y="216" text-anchor="middle" font-size="11.5" fill="#2563eb" font-weight="700">3.4 m away</text>' +
      // Far ball (1.9x bigger in 3D to cast same screen size!)
      '<circle cx="610" cy="134" r="42" fill="url(#ballGrad)" stroke="#334155" stroke-width="1.5"/>' +
      '<text x="610" y="72" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">Far ball (1.9x farther)</text>' +
      '<text x="610" y="85" text-anchor="middle" font-size="11" fill="#526071">Must be 1.9x wider in 3D</text>' +
      '<text x="610" y="216" text-anchor="middle" font-size="11.5" fill="#ea580c" font-weight="700">6.4 m away (1.9x)</text>' +
      // Distance bracket
      '<line x1="365" y1="201" x2="610" y2="201" stroke="#15803d" stroke-width="1.6" stroke-dasharray="4 3"/>' +
      '</svg>'
    );
  }

  // Unified Part 1 bar chart builder (used in Section D alone and Section G with AI models)
  function buildPart1ChartHtml(m, includeModels) {
    const aiMean = (includeModels && m.bench) ? m.bench.part1.mean_4models : null;
    const allVals = [0, 100];
    m.p1.stages.forEach(s => {
      if (Number.isFinite(s.noshadow_pct)) allVals.push(s.noshadow_pct);
      if (Number.isFinite(s.shadow_pct)) allVals.push(s.shadow_pct);
      if (aiMean && aiMean[s.key]) {
        allVals.push(aiMean[s.key].noshadow_pct, aiMean[s.key].shadow_pct);
      }
    });
    const minX = Math.min(-20, Math.floor((Math.min.apply(null, allVals) - 8) / 10) * 10);
    const maxX = Math.max(115, Math.ceil((Math.max.apply(null, allVals) + 12) / 10) * 10);
    const span = maxX - minX;
    const toPct = v => ((v - minX) / span) * 100;
    const zeroLeft = toPct(0);
    const truthLeft = toPct(100);

    function renderBarSvg(rowsSpec, svgHeight) {
      const W = 440;
      const xOf = v => ((v - minX) / span) * W;
      const x0 = xOf(0);
      const x100 = xOf(100);
      const ticks = [0, 25, 50, 75, 100];
      let svg = '<svg class="bar-svg" viewBox="0 0 ' + W + ' ' + svgHeight + '" preserveAspectRatio="none">';
      svg += '<defs><pattern id="aiHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#cbd5e1"/><line x1="0" y1="0" x2="0" y2="6" stroke="#64748b" stroke-width="2.2"/></pattern></defs>';
      ticks.forEach(tk => {
        if (tk < minX || tk > maxX) return;
        const xt = xOf(tk);
        if (tk === 100) {
          svg += '<line x1="' + xt.toFixed(1) + '" y1="0" x2="' + xt.toFixed(1) + '" y2="' + svgHeight + '" stroke="' + COLORS.truth + '" stroke-width="2" stroke-dasharray="5 4"/>';
        } else if (tk === 0) {
          svg += '<line x1="' + xt.toFixed(1) + '" y1="0" x2="' + xt.toFixed(1) + '" y2="' + svgHeight + '" stroke="#94a3b8" stroke-width="1.5"/>';
        } else {
          svg += '<line x1="' + xt.toFixed(1) + '" y1="0" x2="' + xt.toFixed(1) + '" y2="' + svgHeight + '" stroke="#e2e8f0" stroke-width="1"/>';
        }
      });
      rowsSpec.forEach(r => {
        const val = Number.isFinite(r.val) ? r.val : 0;
        const rVal = Math.round(val) === 0 ? 0 : Math.round(val);
        const xv = xOf(val);
        const bx = Math.min(x0, xv);
        const bw = Math.max(2, Math.abs(xv - x0));
        svg += '<rect x="' + bx.toFixed(1) + '" y="' + r.y + '" width="' + bw.toFixed(1) + '" height="' + r.h + '" rx="3" fill="' + r.fill + '"' + (r.stroke ? ' stroke="' + r.stroke + '" stroke-width="1"' : '') + '/>';
        const label = rVal + '%';
        const onRight = rVal >= 0;
        const tx = onRight ? Math.min(W - 34, bx + bw + 5) : Math.max(4, bx - 30);
        svg += '<text x="' + tx.toFixed(1) + '" y="' + (r.y + r.h - 2) + '" font-size="11.5" font-weight="700" fill="' + r.textCol + '">' + label + '</text>';
      });
      svg += '</svg>';
      return svg;
    }

    const legendItems = [
      '<span class="leg-item"><span class="swatch" style="background:' + COLORS.noShadow + '"></span>You, no shadow</span>',
      '<span class="leg-item"><span class="swatch" style="background:' + COLORS.shadow + '"></span>You, with shadow</span>'
    ];
    if (aiMean) {
      legendItems.push('<span class="leg-item"><span class="swatch swatch-hatch"></span>AI average (4 models), no shadow</span>');
      legendItems.push('<span class="leg-item"><span class="swatch" style="background:' + COLORS.aiDark + '"></span>AI average (4 models), with shadow</span>');
    }
    legendItems.push('<span class="leg-item"><span class="swatch-line"></span>True 3D depth (100%)</span>');

    let html = '<div class="chart-legend">' + legendItems.join('') + '</div>';
    html += '<div class="p1-chart-wrap">';
    // Axis header aligned with chart track
    html += '<div class="p1-axis-row"><div></div><div class="p1-axis-track">' +
      '<span class="ax-tick" style="left:' + zeroLeft.toFixed(1) + '%">0% (flat)</span>' +
      '<span class="ax-tick" style="left:' + toPct(50).toFixed(1) + '%">50%</span>' +
      '<span class="ax-tick ax-truth" style="left:' + truthLeft.toFixed(1) + '%">100% truth</span>' +
      '</div></div>';

    m.p1.stages.forEach(s => {
      const bars = [];
      let svgH = 42;
      if (aiMean && aiMean[s.key]) {
        svgH = 74;
        bars.push({ val: s.noshadow_pct, y: 4,  h: 13, fill: COLORS.noShadow, textCol: COLORS.noShadow });
        bars.push({ val: aiMean[s.key].noshadow_pct, y: 19, h: 12, fill: 'url(#aiHatch)', stroke: COLORS.aiDark, textCol: COLORS.aiDark });
        bars.push({ val: s.shadow_pct,   y: 38, h: 13, fill: COLORS.shadow,   textCol: COLORS.shadow });
        bars.push({ val: aiMean[s.key].shadow_pct,   y: 53, h: 12, fill: COLORS.aiDark, textCol: COLORS.aiDark });
      } else {
        bars.push({ val: s.noshadow_pct, y: 4,  h: 15, fill: COLORS.noShadow, textCol: COLORS.noShadow });
        bars.push({ val: s.shadow_pct,   y: 23, h: 15, fill: COLORS.shadow,   textCol: COLORS.shadow });
      }
      html += '<div class="p1-row">' +
        '<div class="p1-label">' +
        '  <img class="p1-thumb" src="img/' + esc(s.bg) + '" alt="' + esc(s.name) + '">' +
        '  <div class="p1-lname"><b>' + esc(s.name) + '</b><span class="p1-lclue">' + esc(s.clue) + '</span></div>' +
        '</div>' +
        '<div class="p1-bars">' + renderBarSvg(bars, svgH) + '</div>' +
        '</div>';
    });
    html += '</div>';
    return html;
  }

  // Horizontal 0-100% bar helper for Part 2 charts (Section F & Section G)
  function buildPctBarsHtml(items) {
    return '<div class="p2-chart">' + items.map(it => {
      const p = Math.max(0, Math.min(100, Number.isFinite(it.pct) ? it.pct : 0));
      return '<div class="p2-bar-row">' +
        '<div class="p2-bar-meta"><span>' + esc(it.label) + '</span><b>' + esc(it.valText) + '</b></div>' +
        '<div class="p2-track"><div class="p2-fill" style="width:' + p.toFixed(1) + '%;background:' + it.color + '"></div></div>' +
        '</div>';
    }).join('') + '</div>';
  }

  // Grouped You-vs-AI 0-100% bar chart for Section G Part 2 comparisons
  function buildGroupedComparisonHtml(groups) {
    return '<div class="grp-chart">' + groups.map(g => {
      const uP = Math.max(0, Math.min(100, Number.isFinite(g.youPct) ? g.youPct : 0));
      const aP = Math.max(0, Math.min(100, Number.isFinite(g.aiPct) ? g.aiPct : 0));
      return '<div class="grp-item">' +
        '<div class="grp-title">' + esc(g.title) + '</div>' +
        '<div class="grp-subrow"><span class="grp-who">You</span>' +
        '  <div class="p2-track"><div class="p2-fill" style="width:' + uP.toFixed(1) + '%;background:' + g.youColor + '"></div></div>' +
        '  <span class="grp-num" style="color:' + g.youColor + '">' + rInt(g.youPct) + '%</span></div>' +
        '<div class="grp-subrow"><span class="grp-who">AI avg</span>' +
        '  <div class="p2-track"><div class="p2-fill" style="width:' + aP.toFixed(1) + '%;background:' + COLORS.aiDark + '"></div></div>' +
        '  <span class="grp-num" style="color:' + COLORS.aiDark + '">' + rInt(g.aiPct) + '%</span></div>' +
        '</div>';
    }).join('') + '</div>';
  }

  // Render Section B Part 1 real composite thumbnail onto a <canvas>
  function drawPart1CompositeThumb(canvas, design) {
    if (!canvas || !design) return Promise.resolve();
    const cond = design.part1.conditions.find(c => c.cond === 'pbr|sphere_shadow') || design.part1.conditions[0];
    if (!cond) return Promise.resolve();
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const scale = W / design.part1.canvas;
    function load(src) {
      return new Promise(res => {
        const im = new Image();
        im.onload = () => res(im);
        im.onerror = () => res(null);
        im.src = 'img/' + src;
      });
    }
    return Promise.all([load(cond.bg), load(cond.sprite)]).then(([bg, sp]) => {
      ctx.fillStyle = '#7f7f7f';
      ctx.fillRect(0, 0, W, H);
      if (bg) ctx.drawImage(bg, 0, 0, W, H);
      if (sp) {
        const bs = cond.sprite_scale || 1;
        [cond.far, cond.near].forEach(pt => {
          const w = sp.width * bs * scale;
          const h = sp.height * bs * scale;
          const x0 = (pt[0] - cond.anchor[0] * bs) * scale;
          const y0 = (pt[1] - cond.anchor[1] * bs) * scale;
          ctx.drawImage(sp, x0, y0, w, h);
        });
      }
    });
  }

  // Render full debrief DOM (Sections A through J + sticky TOC)
  function renderDebrief(container, opts) {
    const p1Data = opts.p1Data;
    const p2Data = opts.p2Data;
    const design = opts.design || window.DESIGN_V4;
    const bench = opts.bench || window.MODEL_BENCHMARKS_V4;
    const m = computeMetrics(p1Data, p2Data, design, bench);

    const p1Insights = buildPart1Insights(m);
    const p2Insights = buildPart2Insights(m);
    const cmpInsights = buildComparisonInsights(m);

    const p1ExpandRows = bench ? bench.part1.models.map(mod => {
      const cells = STAGE_INFO.map(st => {
        const v = mod.by_stage[st.key];
        return '<td><span style="color:' + COLORS.noShadow + '">' + rInt(v.noshadow_pct) + '%</span> / <span style="color:' + COLORS.shadow + '">' + rInt(v.shadow_pct) + '%</span></td>';
      }).join('');
      return '<tr><td><b>' + esc(mod.label) + '</b><div class="m-blurb">' + esc(mod.blurb) + '</div></td>' + cells + '</tr>';
    }).join('') : '';

    const p2PassModels = bench ? bench.part2.models.filter(x => x.pass_sphere) : [];
    const p2FailModels = bench ? bench.part2.models.filter(x => !x.pass_sphere) : [];
    const p2PassRows = p2PassModels.map(mod => (
      '<tr><td><b>' + esc(mod.label) + '</b><div class="m-blurb">' + esc(mod.blurb) + '</div></td>' +
      '<td>' + rInt(mod.top_acc_pct) + '%</td><td>' + rInt(mod.bottom_acc_pct) + '%</td>' +
      '<td>' + rInt(mod.camA_flip_pct) + '%</td><td>' + rInt(mod.camB_flip_pct) + '%</td>' +
      '<td><span class="pill-ok">' + Math.round(mod.sphere_frac * 100) + '%</span></td></tr>'
    )).join('');
    const p2FailRows = p2FailModels.map(mod => (
      '<tr class="row-fail"><td><b>' + esc(mod.label) + '</b><div class="m-blurb">' + esc(mod.blurb) + '</div></td>' +
      '<td>' + rInt(mod.top_acc_pct) + '%</td><td>' + rInt(mod.bottom_acc_pct) + '%</td>' +
      '<td>' + rInt(mod.camA_flip_pct) + '%</td><td>' + rInt(mod.camB_flip_pct) + '%</td>' +
      '<td><span class="pill-fail">' + Math.round(mod.sphere_frac * 100) + '%</span></td></tr>'
    )).join('');

    const sp = m.p2.showcase_pair;
    const showcaseHtml = sp ? (
      '<div class="pair-showcase">' +
      '  <div class="pair-head">Same photo, turned upside down. What did you see?</div>' +
      '  <div class="pair-grid">' +
      '    <div class="pair-card">' +
      '      <img src="img_p2/' + esc(sp.t0.file) + '" alt="Upright photo from your session">' +
      '      <div class="pair-cap"><b>Upright photo</b> (light from ' + esc(sp.t0.eff_image_light) + ')<br>' +
      '      You answered: <span class="ans-tag">' + esc(capFirst(sp.t0.response)) + '</span><br>' +
      '      <span class="small">True shape: ' + esc(sp.true_polarity) + '</span></div>' +
      '    </div>' +
      '    <div class="pair-card">' +
      '      <img src="img_p2/' + esc(sp.t180.file) + '" alt="Same photo turned 180 degrees from your session">' +
      '      <div class="pair-cap"><b>Turned upside down (180 deg)</b> (light from ' + esc(sp.t180.eff_image_light) + ')<br>' +
      '      You answered: <span class="ans-tag">' + esc(capFirst(sp.t180.response)) + '</span><br>' +
      '      <span class="small">True shape: ' + esc(sp.true_polarity) + '</span></div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="pair-verdict">' + (sp.flipped
        ? 'Your answer changed from <b>' + esc(sp.t0.response) + '</b> to <b>' + esc(sp.t180.response) + '</b> when the exact same photo was rotated 180 degrees.'
        : 'You gave the same answer (<b>' + esc(sp.t0.response) + '</b>) for both orientations of this photo.') + '</div>' +
      '</div>'
    ) : '';

    const ladderStripHtml = '<div class="ladder-strip">' + STAGE_INFO.map((st, idx) => (
      '<div class="ladder-card">' +
      '  <img src="img/' + esc(st.bg) + '" alt="' + esc(st.name) + '">' +
      '  <div class="ladder-step">' + (idx + 1) + '. ' + esc(st.name) + '</div>' +
      '  <div class="ladder-clue">' + esc(st.clue) + '</div>' +
      '</div>'
    )).join('') + '</div>';

    const catchHtml = '<div class="catch-box"><b>Your attention checks (Part 1):</b>' +
      '<div class="catch-grid">' + m.p1.catch_rows.map(c => (
        '<div class="catch-item">' +
        '  <div class="catch-lbl">' + esc(c.label) + '</div>' +
        '  <div class="catch-vals">Target: <b>' + c.far_scale.toFixed(2) + 'x</b> &middot; You matched: <b>' + c.s_final.toFixed(2) + 'x</b> ' +
        '  <span class="' + (c.passed ? 'pill-ok' : 'pill-fail') + '">' + (c.passed ? 'Passed' : 'Missed') + '</span></div>' +
        '</div>'
      )).join('') + '</div></div>';

    const aiP2 = bench ? bench.part2.passing_mean : null;
    const srcInfo = bench ? bench.source : null;

    container.innerHTML =
      // Sticky mini TOC
      '<nav class="deb-toc" aria-label="Results sections">' +
      '  <a href="#sec-what">What you did</a>' +
      '  <span class="toc-dot">&middot;</span><a href="#sec-p1">Part 1</a>' +
      '  <span class="toc-dot">&middot;</span><a href="#sec-p2">Part 2</a>' +
      '  <span class="toc-dot">&middot;</span><a href="#sec-ai">AI models</a>' +
      '  <span class="toc-dot">&middot;</span><a href="#sec-why">Why it matters</a>' +
      '  <span class="toc-dot">&middot;</span><a href="#sec-more">Learn more</a>' +
      '</nav>' +

      // SECTION A: Thank you hero
      '<section class="deb-card deb-hero" id="sec-hero">' +
      '  <h1>Thank you for taking part</h1>' +
      '  <p class="hero-lead">You completed <b>' + m.counts.p1_total + ' size judgments</b> and <b>' + m.counts.p2_scored_and_catch + ' shape judgments</b>. Your answers help us test whether AI depth models see the world the way people do.</p>' +
      '  <div class="tile-grid">' +
      '    <div class="tile tile-orange">' +
      '      <div class="tile-label">Depth you saw in the realistic room with a shadow</div>' +
      '      <div class="tile-num" id="deb_tile_p1">' + fmtPct(m.p1.pbr_shadow_pct) + '</div>' +
      '      <div class="tile-sub">of the true 3D depth</div>' +
      '    </div>' +
      '    <div class="tile tile-blue">' +
      '      <div class="tile-label">Light-from-above illusion</div>' +
      '      <div class="tile-num" id="deb_tile_p2">' + m.p2.bot_fooled + ' of ' + m.p2.bot_total + '</div>' +
      '      <div class="tile-sub">fooled in photos lit from below</div>' +
      '    </div>' +
      '    <div class="tile tile-green">' +
      '      <div class="tile-label">Attention checks passed</div>' +
      '      <div class="tile-num" id="deb_tile_checks">' + m.checks.total_passed + ' of ' + m.checks.total_checks + '</div>' +
      '      <div class="tile-sub">easy check trials across both parts</div>' +
      '    </div>' +
      '  </div>' +
      '</section>' +

      // SECTION B: What you just did
      '<section class="deb-card" id="sec-what">' +
      '  <h2>What you just did</h2>' +
      '  <div class="two-col">' +
      '    <div class="sub-card">' +
      '      <div class="sub-card-media"><canvas id="deb_p1_thumb" width="260" height="260" aria-label="Example Part 1 corridor picture"></canvas></div>' +
      '      <h3>Part 1: Size matching</h3>' +
      '      <ul>' +
      '        <li>You resized the lower ball until both balls looked the same size.</li>' +
      '        <li>You did this on 6 kinds of background, with and without a shadow under the ball.</li>' +
      '        <li>A few trials were easy checks to make sure the task was working.</li>' +
      '      </ul>' +
      '    </div>' +
      '    <div class="sub-card">' +
      '      <div class="sub-card-media">' + (m.p2.thumb_file ? '<img src="img_p2/' + esc(m.p2.thumb_file) + '" alt="Example Part 2 ground surface photo">' : '') + '</div>' +
      '      <h3>Part 2: Bumps and dents</h3>' +
      '      <ul>' +
      '        <li>You decided whether shapes in sand, snow or mud were bumps or dents.</li>' +
      '        <li>Every photo appeared twice: once normal, once turned upside down.</li>' +
      '        <li>Two extra check photos helped confirm the images looked clear.</li>' +
      '      </ul>' +
      '    </div>' +
      '  </div>' +
      '</section>' +

      // SECTION C + D: Part 1 illusion & personal results
      '<section class="deb-card" id="sec-p1">' +
      '  <h2>The illusion in Part 1: why the far ball looks bigger</h2>' +
      '  <div class="callout-surprise">Surprise: in every picture both balls were exactly the same size on your screen.</div>' +
      '  <p>Your brain knows that far things cast a smaller image on your eye. So when something far down a hallway is not small on the screen, your brain assumes it must be big in real life. That automatic scaling is called <b>size constancy</b> (also known as <b>Emmert&rsquo;s law</b>, the rule that perceived size equals image size times perceived distance), and it is why the moon looks huge near the horizon.</p>' +
      '  <div class="diagram-wrap">' + buildCorridorDiagramSvg() + '</div>' +
      '  <div class="scale-box">' +
      '    <p style="margin:0 0 8px"><b>How we measure what you saw:</b> How much you enlarged the near ball tells us how much depth you saw.</p>' +
      '    <ul style="margin:0;padding-left:20px">' +
      '      <li><b>0%</b> = you matched the pixels exactly (saw the picture as flat).</li>' +
      '      <li><b>100%</b> = you fully corrected for the real 3D distance (the far ball sits 1.9x farther away).</li>' +
      '    </ul>' +
      '  </div>' +
      '  <h3>The 6 backgrounds, from flat to realistic</h3>' +
      '  <p class="muted">We stepped through 6 backgrounds, adding one visual depth clue at a time:</p>' +
      ladderStripHtml +
      '  <p class="contact-note"><b>Why shadows matter:</b> A <b>contact shadow</b> (a shadow directly touching the ball) tells your visual system exactly where the ball sits on the floor, instead of floating in midair.</p>' +
      '  <hr class="sec-div">' +
      '  <h2>Your Part 1 results</h2>' +
      '  <p class="muted">Each bar shows your personal depth score as a percentage of the true 3D distance ratio (practice and check trials excluded; blue = no shadow, orange = with shadow, dashed green line = 100% true 3D depth).</p>' +
      buildPart1ChartHtml(m, false) +
      '  <div class="insights-box">' + p1Insights.map(s => '<p>' + esc(s) + '</p>').join('') + '</div>' +
      catchHtml +
      '</section>' +

      // SECTION E + F: Part 2 illusion & personal results
      '<section class="deb-card" id="sec-p2">' +
      '  <h2>The illusion in Part 2: light from above</h2>' +
      '  <p>On Earth, light almost always comes from above, so your brain assumes it. A bump lit from above is bright on top and dark below. Turn the photo upside down and it looks like a dent, even though nothing changed except the direction of light. Vision scientists call this the <b>light-from-above prior</b> (a built-in brain assumption described by V. S. Ramachandran, 1988).</p>' +
      showcaseHtml +
      '  <p class="muted" style="margin-top:14px"><b>Why camera angle matters:</b> From directly above there are few other clues, so the light rule wins. From an angle, <b>perspective</b> (how the flat ground and fence slope away into distance) gives extra clues that can override it.</p>' +
      '  <hr class="sec-div">' +
      '  <h2>Your Part 2 results</h2>' +
      '  <div class="two-col">' +
      '    <div class="chart-panel">' +
      '      <h3>Correct answers by light direction</h3>' +
      buildPctBarsHtml([
        { label: 'Light from top of photo',    pct: m.p2.top_acc_pct, valText: rInt(m.p2.top_acc_pct) + '% (' + m.p2.top_correct + ' of ' + m.p2.top_total + ')', color: COLORS.noShadow },
        { label: 'Light from bottom of photo', pct: m.p2.bot_acc_pct, valText: rInt(m.p2.bot_acc_pct) + '% (' + m.p2.bot_correct + ' of ' + m.p2.bot_total + ')', color: COLORS.shadow }
      ]) +
      '    </div>' +
      '    <div class="chart-panel">' +
      '      <h3>Your answer changed when turned upside down</h3>' +
      '      <p class="small" style="margin:0 0 10px">Overall: <b>' + m.p2.total_flips + ' of ' + m.p2.total_pairs + ' pairs (' + rInt(m.p2.total_flip_pct) + '%)</b></p>' +
      buildPctBarsHtml([
        { label: 'Directly above (' + m.p2.camA_pairs + ' pairs)', pct: m.p2.camA_flip_pct, valText: rInt(m.p2.camA_flip_pct) + '% (' + m.p2.camA_flips + ' of ' + m.p2.camA_pairs + ')', color: COLORS.shadow },
        { label: 'Angled view (' + m.p2.camB_pairs + ' pairs)',    pct: m.p2.camB_flip_pct, valText: rInt(m.p2.camB_flip_pct) + '% (' + m.p2.camB_flips + ' of ' + m.p2.camB_pairs + ')', color: COLORS.noShadow }
      ]) +
      '    </div>' +
      '  </div>' +
      '  <div class="insights-box">' + p2Insights.map(s => '<p>' + esc(s) + '</p>').join('') + '</div>' +
      '</section>' +

      // SECTION G: How AI depth models did
      '<section class="deb-card" id="sec-ai">' +
      '  <h2>How AI depth models did on the same pictures</h2>' +
      '  <p>A <b>depth model</b> is an AI that looks at a single photo and estimates how far away every pixel is. They power phone portrait modes, robots and AR (augmented reality). We asked 4 of them the same question we asked you.</p>' +
      '  <div class="match-pill">Stimulus check: both Part 1 and Part 2 model scores come from the <b>exact pictures you saw</b> (all 28 unique Part 1 corridor scenes at equal ball size, and the exact 24 Part 2 ground photos).</div>' +
      '  <h3>Part 1: You vs 4 AI depth models</h3>' +
      '  <p class="muted">Same 0% to 100% scale and dashed green truth line. Blue and orange bars are your answers; hatched grey and dark charcoal bars are the 4-model average.</p>' +
      buildPart1ChartHtml(m, true) +
      '  <div class="toggle-wrap">' +
      '    <button type="button" class="toggle-btn" id="btn_toggle_p1_models" aria-expanded="false">Show each model (4 AI models)</button>' +
      '    <div class="expand-box" id="box_p1_models" style="display:none">' +
      '      <div class="table-scroll"><table class="mod-tbl"><thead><tr><th>Model</th>' +
             STAGE_INFO.map(s => '<th>' + esc(s.short) + '<br><span class="th-sub">no sh / +sh</span></th>').join('') +
      '      </tr></thead><tbody>' + p1ExpandRows + '</tbody></table></div>' +
      '    </div>' +
      '  </div>' +
      '  <hr class="sec-div">' +
      '  <h3>Part 2: You vs ' + (aiP2 ? (aiP2.n_passing + ' of ' + aiP2.n_total) : '13 of 18') + ' AI models</h3>' +
      '  <p class="muted">Before testing bumps and dents, we ran a basic <b>sphere check</b> (making sure a model sees an ordinary lit ball as sticking out, not caving in). Only <b>' + (aiP2 ? (aiP2.n_passing + ' of ' + aiP2.n_total) : '13 of 18') + ' models</b> passed; below is their average next to yours.</p>' +
      (aiP2 ? (
        '<div class="two-col">' +
        '  <div class="chart-panel"><h4>Correct answers: top vs bottom light</h4>' +
        buildGroupedComparisonHtml([
          { title: 'Light from top',    youPct: m.p2.top_acc_pct, aiPct: aiP2.top_acc_pct,    youColor: COLORS.noShadow },
          { title: 'Light from bottom', youPct: m.p2.bot_acc_pct, aiPct: aiP2.bottom_acc_pct, youColor: COLORS.shadow }
        ]) +
        '  </div>' +
        '  <div class="chart-panel"><h4>Answer changed when turned upside down</h4>' +
        buildGroupedComparisonHtml([
          { title: 'Directly above', youPct: m.p2.camA_flip_pct, aiPct: aiP2.camA_flip_pct, youColor: COLORS.shadow },
          { title: 'Angled view',    youPct: m.p2.camB_flip_pct, aiPct: aiP2.camB_flip_pct, youColor: COLORS.noShadow }
        ]) +
        '  </div>' +
        '</div>'
      ) : '') +
      '  <div class="toggle-wrap">' +
      '    <button type="button" class="toggle-btn" id="btn_toggle_p2_models" aria-expanded="false">Show each model (all ' + (aiP2 ? aiP2.n_total : 18) + ' models)</button>' +
      '    <div class="expand-box" id="box_p2_models" style="display:none">' +
      '      <div class="table-scroll"><table class="mod-tbl"><thead><tr><th>Model</th><th>Top light</th><th>Bottom light</th><th>Flip (above)</th><th>Flip (angled)</th><th>Sphere check</th></tr></thead><tbody>' +
             p2PassRows +
      '      <tr class="fail-sep"><td colspan="6">Failed sphere check (below 90%): These models do not even show a lit ball as a bump, so their answers here can&rsquo;t be trusted.</td></tr>' +
             p2FailRows +
      '      </tbody></table></div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="insights-box">' + cmpInsights.map(s => '<p>' + esc(s) + '</p>').join('') + '</div>' +
      (srcInfo ? '<p class="source-note"><b>Model data source:</b> ' + esc(srcInfo.repo) + ' repository (commit <code>' + esc(srcInfo.commit) + '</code>), read from <code>' + esc(srcInfo.part1_file) + '</code> (<code>ladder_pct</code> scaled to % of truth with R_GT = ' + srcInfo.part1_R_GT_used + ') and <code>' + esc(srcInfo.part2_file) + '</code> (' + aiP2.n_passing + ' of ' + aiP2.n_total + ' models pass sphere check &ge; 90%).</p>' : '') +
      '</section>' +

      // SECTION H: Why this matters
      '<section class="deb-card" id="sec-why">' +
      '  <h2>Why this matters</h2>' +
      '  <p>Our project asks whether AI depth models reason about the real 3D scene or use the same 2D shortcuts as people (shadows, light from above, and perspective lines). Sharing a shortcut with people is not a bug, but it is not true 3D understanding either. Comparing physical truth, people, and models on identical pictures is the only way to tell these apart. Your answers are the &ldquo;people&rdquo; part of that comparison.</p>' +
      '</section>' +

      // SECTION I: Want to learn more?
      '<section class="deb-card" id="sec-more">' +
      '  <h2>Want to learn more?</h2>' +
      '  <p class="muted">Four classic visual illusions behind this study:</p>' +
      '  <div class="learn-grid">' +
      '    <a class="learn-item" href="https://en.wikipedia.org/wiki/Moon_illusion" target="_blank" rel="noopener noreferrer"><b>The Moon illusion</b><span>Why the moon looks huge near the horizon even though it stays the same width in the sky.</span></a>' +
      '    <a class="learn-item" href="https://gandalf.psych.umn.edu/users/kersten/kersten-lab/demos/shadows.html" target="_blank" rel="noopener noreferrer"><b>Kersten&rsquo;s ball-in-a-box</b><span>A moving shadow alone makes a completely still ball look like it rises and travels in depth.</span></a>' +
      '    <a class="learn-item" href="https://en.wikipedia.org/wiki/Crater_illusion" target="_blank" rel="noopener noreferrer"><b>Ramachandran&rsquo;s bumps and dents</b><span>How the brain&rsquo;s light-from-above assumption turns craters into domes when a photo is inverted.</span></a>' +
      '    <a class="learn-item" href="https://en.wikipedia.org/wiki/Ponzo_illusion" target="_blank" rel="noopener noreferrer"><b>The Ponzo illusion</b><span>Two identical bars look different in size when placed between converging perspective lines.</span></a>' +
      '  </div>' +
      '  <p class="project-line">SHADE, CV8508 Perceptual Cognition for Computer Vision, MBZUAI, by Arina Kharlamova, Guoran Hu and Abhishek Basu.</p>' +
      '</section>' +

      // SECTION J: Keep / save your results
      '<section class="deb-card" id="sec-save">' +
      '  <h2>Keep or save your results</h2>' +
      '  <p class="muted">Download a clean one-page summary image of your personal scores alongside the AI models (contains your random study ID only, never your name), or keep the full JSON backup of your answers.</p>' +
      '  <div class="btn-row">' +
      '    <button type="button" class="primary" id="btn_save_card">Save my results (.png card)</button>' +
      '    <button type="button" class="secondary" id="btn_dl_json_bottom">Download Backup Copy (.json, ID only)</button>' +
      '  </div>' +
      '</section>';

    // Wire expandable model toggles
    const t1 = container.querySelector('#btn_toggle_p1_models');
    const b1 = container.querySelector('#box_p1_models');
    if (t1 && b1) {
      t1.onclick = () => {
        const open = b1.style.display !== 'none';
        b1.style.display = open ? 'none' : 'block';
        t1.setAttribute('aria-expanded', String(!open));
        t1.textContent = open ? 'Show each model (4 AI models)' : 'Hide individual models';
      };
    }
    const t2 = container.querySelector('#btn_toggle_p2_models');
    const b2 = container.querySelector('#box_p2_models');
    if (t2 && b2) {
      t2.onclick = () => {
        const open = b2.style.display !== 'none';
        b2.style.display = open ? 'none' : 'block';
        t2.setAttribute('aria-expanded', String(!open));
        t2.textContent = open ? ('Show each model (all ' + (aiP2 ? aiP2.n_total : 18) + ' models)') : 'Hide individual models';
      };
    }

    // Wire Save PNG results card & bottom JSON download
    const saveBtn = container.querySelector('#btn_save_card');
    if (saveBtn) {
      saveBtn.onclick = () => downloadResultsCard(m);
    }
    const dlBtn = container.querySelector('#btn_dl_json_bottom');
    if (dlBtn && typeof opts.onDownloadJson === 'function') {
      dlBtn.onclick = opts.onDownloadJson;
    }

    // Render Section B Part 1 composite thumbnail
    const thumbCanvas = container.querySelector('#deb_p1_thumb');
    const thumbReady = drawPart1CompositeThumb(thumbCanvas, design);

    return { metrics: m, thumbReady };
  }

  // Generate crisp one-page PNG summary card via HTML5 Canvas (study ID ONLY, zero name!)
  function renderResultsCardDataUrl(m) {
    const W = 1200, H = 1480;
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const g = cv.getContext('2d');

    function roundRect(x, y, w, h, r, fill, stroke) {
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.5; g.stroke(); }
    }

    // Background
    g.fillStyle = '#f4f6f9';
    g.fillRect(0, 0, W, H);

    // Header band
    roundRect(40, 36, W - 80, 118, 16, '#1e293b', null);
    g.fillStyle = '#ffffff';
    g.font = '700 32px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
    g.fillText('SHADE Visual Perception Study: Your Results', 72, 90);
    g.fillStyle = '#cbd5e1';
    g.font = '500 18px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
    g.fillText('Study ID: ' + m.participant_id + '   |   Completed ' + m.counts.p1_total + ' size judgments and ' + m.counts.p2_scored_and_catch + ' shape judgments', 72, 126);

    // 3 Headline Tiles
    const tileW = (W - 80 - 36) / 3;
    const tiles = [
      { lbl: 'Realistic room + shadow', val: fmtPct(m.p1.pbr_shadow_pct), sub: 'of the true 3D depth', col: COLORS.shadow, bg: '#fff7ed', bd: '#fdba74' },
      { lbl: 'Light-from-above illusion', val: m.p2.bot_fooled + ' of ' + m.p2.bot_total, sub: 'fooled when lit from below', col: COLORS.noShadow, bg: '#eff6ff', bd: '#93c5fd' },
      { lbl: 'Attention checks passed', val: m.checks.total_passed + ' of ' + m.checks.total_checks, sub: 'easy check trials', col: COLORS.truth, bg: '#f0fdf4', bd: '#86efac' }
    ];
    tiles.forEach((t, i) => {
      const tx = 40 + i * (tileW + 18);
      roundRect(tx, 178, tileW, 134, 14, t.bg, t.bd);
      g.fillStyle = '#475569';
      g.font = '600 16px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
      g.fillText(t.lbl, tx + 22, 212);
      g.fillStyle = t.col;
      g.font = '800 40px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
      g.fillText(t.val, tx + 22, 265);
      g.fillStyle = '#526071';
      g.font = '500 15px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
      g.fillText(t.sub, tx + 22, 294);
    });

    // Part 1 Card
    roundRect(40, 336, W - 80, 590, 16, '#ffffff', '#dbe3ee');
    g.fillStyle = COLORS.ink;
    g.font = '700 24px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
    g.fillText('Part 1: Perceived Depth Across 6 Backgrounds (You vs 4 AI Depth Models)', 70, 380);

    // Legend
    const legY = 412;
    const legItems = [
      { x: 70,  col: COLORS.noShadow, txt: 'You, no shadow' },
      { x: 255, col: COLORS.shadow,   txt: 'You, with shadow' },
      { x: 465, col: COLORS.aiLight,  txt: 'AI avg, no shadow' },
      { x: 675, col: COLORS.aiDark,   txt: 'AI avg, with shadow' },
      { x: 895, col: COLORS.truth,    txt: '100% True 3D depth', dashed: true }
    ];
    legItems.forEach(li => {
      if (li.dashed) {
        g.save();
        g.strokeStyle = li.col;
        g.lineWidth = 3;
        g.setLineDash([6, 4]);
        g.beginPath(); g.moveTo(li.x, legY - 5); g.lineTo(li.x + 24, legY - 5); g.stroke();
        g.restore();
      } else {
        g.fillStyle = li.col;
        g.fillRect(li.x, legY - 12, 16, 14);
      }
      g.fillStyle = '#334155';
      g.font = '600 15px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
      g.fillText(li.txt, li.x + (li.dashed ? 30 : 22), legY);
    });

    // Part 1 Plot area
    const aiP1 = m.bench ? m.bench.part1.mean_4models : null;
    const vals1 = [0, 100];
    m.p1.stages.forEach(s => {
      if (Number.isFinite(s.noshadow_pct)) vals1.push(s.noshadow_pct);
      if (Number.isFinite(s.shadow_pct)) vals1.push(s.shadow_pct);
      if (aiP1 && aiP1[s.key]) vals1.push(aiP1[s.key].noshadow_pct, aiP1[s.key].shadow_pct);
    });
    const minX = Math.min(-20, Math.floor((Math.min.apply(null, vals1) - 8) / 10) * 10);
    const maxX = Math.max(115, Math.ceil((Math.max.apply(null, vals1) + 12) / 10) * 10);
    const pxL = 305, pxR = 1110, pxW = pxR - pxL;
    const xOf = v => pxL + ((v - minX) / (maxX - minX)) * pxW;
    const x0 = xOf(0);
    const topY = 444, rowH = 74;

    // Grid lines
    [0, 25, 50, 75, 100].forEach(tk => {
      if (tk < minX || tk > maxX) return;
      const xt = xOf(tk);
      g.save();
      g.strokeStyle = tk === 100 ? COLORS.truth : (tk === 0 ? '#64748b' : '#e2e8f0');
      g.lineWidth = tk === 100 ? 2.5 : (tk === 0 ? 1.8 : 1);
      if (tk === 100) g.setLineDash([7, 5]);
      g.beginPath(); g.moveTo(xt, topY - 6); g.lineTo(xt, topY + rowH * 6 - 4); g.stroke();
      g.restore();
      g.fillStyle = tk === 100 ? COLORS.truth : '#64748b';
      g.font = tk === 100 ? '700 14px system-ui, sans-serif' : '600 13px system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText(tk === 100 ? '100% truth' : (tk + '%'), xt, topY + rowH * 6 + 16);
    });
    g.textAlign = 'left';

    m.p1.stages.forEach((s, idx) => {
      const ry = topY + idx * rowH;
      g.fillStyle = COLORS.ink;
      g.font = '700 16px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
      g.fillText(s.name, 70, ry + 32);
      g.fillStyle = COLORS.muted;
      g.font = '400 13px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
      g.fillText(s.clue, 70, ry + 51);

      const bars = [
        { v: s.noshadow_pct, y: ry + 4,  h: 13, col: COLORS.noShadow },
        { v: aiP1 ? aiP1[s.key].noshadow_pct : 0, y: ry + 19, h: 11, col: COLORS.aiLight },
        { v: s.shadow_pct,   y: ry + 35, h: 13, col: COLORS.shadow },
        { v: aiP1 ? aiP1[s.key].shadow_pct : 0,   y: ry + 50, h: 11, col: COLORS.aiDark }
      ];
      bars.forEach(b => {
        const val = Number.isFinite(b.v) ? b.v : 0;
        const rVal = Math.round(val) === 0 ? 0 : Math.round(val);
        const xv = xOf(val);
        const bx = Math.min(x0, xv);
        const bw = Math.max(3, Math.abs(xv - x0));
        g.fillStyle = b.col;
        g.fillRect(bx, b.y, bw, b.h);
        g.fillStyle = b.col === COLORS.aiLight ? COLORS.aiDark : b.col;
        g.font = '700 12.5px system-ui, sans-serif';
        const tx = rVal >= 0 ? Math.min(pxR + 6, bx + bw + 6) : Math.max(pxL, bx - 36);
        g.fillText(rVal + '%', tx, b.y + b.h - 1);
      });
    });

    // Part 2 Card
    roundRect(40, 950, W - 80, 425, 16, '#ffffff', '#dbe3ee');
    const aiP2 = m.bench ? m.bench.part2.passing_mean : null;
    g.fillStyle = COLORS.ink;
    g.font = '700 24px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
    g.fillText('Part 2: Light-from-Above Illusion (You vs ' + (aiP2 ? (aiP2.n_passing + ' of ' + aiP2.n_total) : '13 of 18') + ' Sphere-Passing AI Models)', 70, 994);

    function drawP2Group(gx, gy, gw, title, rows) {
      g.fillStyle = '#334155';
      g.font = '700 18px system-ui, sans-serif';
      g.fillText(title, gx, gy);
      let cy = gy + 28;
      rows.forEach(r => {
        g.fillStyle = COLORS.ink;
        g.font = '600 16px system-ui, sans-serif';
        g.fillText(r.name, gx, cy);
        cy += 12;
        const barX = gx + 76, barW = gw - 146;
        // You bar
        g.fillStyle = '#526071'; g.font = '600 14px system-ui, sans-serif';
        g.fillText('You', gx, cy + 16);
        roundRect(barX, cy + 3, barW, 18, 6, '#e2e8f0', null);
        const uw = Math.max(4, barW * Math.max(0, Math.min(100, r.you)) / 100);
        roundRect(barX, cy + 3, uw, 18, 6, r.col, null);
        g.fillStyle = r.col; g.font = '700 15px system-ui, sans-serif';
        g.fillText(Math.round(r.you) + '%', barX + barW + 10, cy + 17);
        cy += 28;
        // AI bar
        g.fillStyle = '#526071'; g.font = '600 14px system-ui, sans-serif';
        g.fillText('AI avg', gx, cy + 16);
        roundRect(barX, cy + 3, barW, 18, 6, '#e2e8f0', null);
        const aw = Math.max(4, barW * Math.max(0, Math.min(100, r.ai)) / 100);
        roundRect(barX, cy + 3, aw, 18, 6, COLORS.aiDark, null);
        g.fillStyle = COLORS.aiDark; g.font = '700 15px system-ui, sans-serif';
        g.fillText(Math.round(r.ai) + '%', barX + barW + 10, cy + 17);
        cy += 52;
      });
    }

    drawP2Group(70, 1044, 510, 'Correct answers by light direction', [
      { name: 'Light from top of photo',    you: m.p2.top_acc_pct, ai: aiP2 ? aiP2.top_acc_pct : 0,    col: COLORS.noShadow },
      { name: 'Light from bottom of photo', you: m.p2.bot_acc_pct, ai: aiP2 ? aiP2.bottom_acc_pct : 0, col: COLORS.shadow }
    ]);
    drawP2Group(620, 1044, 510, 'Answer changed when turned upside down', [
      { name: 'Directly above (4 pairs)', you: m.p2.camA_flip_pct, ai: aiP2 ? aiP2.camA_flip_pct : 0, col: COLORS.shadow },
      { name: 'Angled view (8 pairs)',    you: m.p2.camB_flip_pct, ai: aiP2 ? aiP2.camB_flip_pct : 0, col: COLORS.noShadow }
    ]);

    g.fillStyle = '#475569';
    g.font = '500 15px system-ui, sans-serif';
    g.fillText('Your total flips: ' + m.p2.total_flips + ' of ' + m.p2.total_pairs + ' pairs (' + rInt(m.p2.total_flip_pct) + '%)   |   Both parts compared against models evaluated on the exact same pictures.', 70, 1344);

    // Footer
    g.fillStyle = '#64748b';
    g.font = '500 14.5px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
    g.fillText('SHADE, CV8508 Perceptual Cognition for Computer Vision, MBZUAI (Arina Kharlamova, Guoran Hu, Abhishek Basu).', 40, 1418);
    g.fillText('Personal summary card for study ID ' + m.participant_id + ' only (no name stored). Model commit: ' + (m.bench ? m.bench.source.commit : '553c01b') + '.', 40, 1444);

    return cv.toDataURL('image/png');
  }

  function downloadResultsCard(m) {
    const url = renderResultsCardDataUrl(m);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'SHADE_results_' + m.participant_id + '.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    return url;
  }

  window.SHADE_DEBRIEF = {
    STAGE_INFO,
    COLORS,
    computeMetrics,
    buildSyntheticDemoSession,
    buildPart1Insights,
    buildPart2Insights,
    buildComparisonInsights,
    renderDebrief,
    renderResultsCardDataUrl,
    downloadResultsCard
  };
})();
