/*
 *  Majiang.Util.xiangting
 */
"use strict";

function _xiangting(m, d, g, j) {

    let n = j ? 4 : 5;
    if (m         > 4) { d += m     - 4; m = 4         }
    if (m + d     > 4) { g += m + d - 4; d = 4 - m     }
    if (m + d + g > n) {                 g = n - m - d }
    if (j) d++;
    return 13 - m * 3 - d * 2 - g;
}

function dazi(bingpai) {

    let n_pai = 0, n_dazi = 0, n_guli = 0;

    for (let n = 1; n <= 9; n++) {
        n_pai += bingpai[n];
        if (n <= 7 && bingpai[n+1] == 0 && bingpai[n+2] == 0) {
            n_dazi += n_pai >> 1;
            n_guli += n_pai  % 2;
            n_pai = 0;
        }
    }
    n_dazi += n_pai >> 1;
    n_guli += n_pai  % 2;

    return { a: [ 0, n_dazi, n_guli ],
             b: [ 0, n_dazi, n_guli ] };
}

function mianzi(bingpai, n = 1) {

    if (n > 9) return dazi(bingpai);

    let max = mianzi(bingpai, n+1);

    if (n <= 7 && bingpai[n] > 0 && bingpai[n+1] > 0 && bingpai[n+2] > 0) {
        bingpai[n]--; bingpai[n+1]--; bingpai[n+2]--;
        let r = mianzi(bingpai, n);
        bingpai[n]++; bingpai[n+1]++; bingpai[n+2]++;
        r.a[0]++; r.b[0]++;
        if (r.a[2] < max.a[2]
            || r.a[2] == max.a[2] && r.a[1] < max.a[1]) max.a = r.a;
        if (r.b[0] > max.b[0]
            || r.b[0] == max.b[0] && r.b[1] > max.b[1]) max.b = r.b;
    }

    if (bingpai[n] >= 3) {
        bingpai[n] -= 3;
        let r = mianzi(bingpai, n+1);
        bingpai[n] += 3;
        r.a[0]++; r.b[0]++;
        if (r.a[2] < max.a[2]
            || r.a[2] == max.a[2] && r.a[1] < max.a[1]) max.a = r.a;
        if (r.b[0] > max.b[0]
            || r.b[0] == max.b[0] && r.b[1] > max.b[1]) max.b = r.b;
    }

    return max;
}

function mianzi_all(shoupai, jiangpai) {

    let r = {
        m: mianzi(shoupai._bingpai.m),
        p: mianzi(shoupai._bingpai.p),
        s: mianzi(shoupai._bingpai.s),
    };

    let z = [0, 0, 0];
    for (let n = 1; n <= 7; n++) {
        if      (shoupai._bingpai.z[n] >= 3) z[0]++;
        else if (shoupai._bingpai.z[n] == 2) z[1]++;
        else if (shoupai._bingpai.z[n] == 1) z[2]++;
    }

    let n_fulou = shoupai._fulou.length;

    let min = 13;

    for (let m of [r.m.a, r.m.b]) {
        for (let p of [r.p.a, r.p.b]) {
            for (let s of [r.s.a, r.s.b]) {
                let x = [n_fulou, 0, 0];
                for (let i = 0; i < 3; i++) {
                    x[i] += m[i] + p[i] + s[i] + z[i];
                }
                let n_xiangting = _xiangting(x[0], x[1], x[2], jiangpai);
                if (n_xiangting < min) min = n_xiangting;
            }
        }
    }

    return min;
}

function xiangting_yiban(shoupai) {

    let min = mianzi_all(shoupai);

    for (let s of ['m','p','s','z']) {
        let bingpai = shoupai._bingpai[s];
        for (let n = 1; n < bingpai.length; n++) {
            if (bingpai[n] >= 2) {
                bingpai[n] -= 2;
                let n_xiangting = mianzi_all(shoupai, true);
                bingpai[n] += 2;
                if (n_xiangting < min) min = n_xiangting;
            }
        }
    }
    if (min == -1 && shoupai._zimo && shoupai._zimo.length > 2) return 0;

    return min;
}

function xiangting_guoshi(shoupai) {

    if (shoupai._fulou.length) return Infinity;

    let n_yaojiu = 0;
    let n_duizi  = 0;

    for (let s of ['m','p','s','z']) {
        let bingpai = shoupai._bingpai[s];
        let nn = (s == 'z') ? [1,2,3,4,5,6,7] : [1,9];
        for (let n of nn) {
            if (bingpai[n] >= 1) n_yaojiu++;
            if (bingpai[n] >= 2) n_duizi++;
        }
    }

    return n_duizi ? 12 - n_yaojiu : 13 - n_yaojiu;
}

function xiangting_qidui(shoupai) {

    if (shoupai._fulou.length) return Infinity;

    let n_duizi = 0;
    let n_guli  = 0;

    for (let s of ['m','p','s','z']) {
        let bingpai = shoupai._bingpai[s];
        for (let n = 1; n < bingpai.length; n++) {
            if      (bingpai[n] >= 2) n_duizi++;
            else if (bingpai[n] == 1) n_guli++;
        }
    }

    if (n_duizi          > 7) n_duizi = 7;
    if (n_duizi + n_guli > 7) n_guli  = 7 - n_duizi;

    return 13 - n_duizi * 2 - n_guli;
}

function xiangting(shoupai) {
    return Math.min(
        xiangting_yiban(shoupai),
        xiangting_guoshi(shoupai),
        xiangting_qidui(shoupai)
    );
}

function tingpai(shoupai, f_xiangting = xiangting) {

    if (shoupai._zimo) return null;

    let pai = [];
    let n_xiangting = f_xiangting(shoupai);
    for (let s of ['m','p','s','z']) {
        let bingpai = shoupai._bingpai[s];
        for (let n = 1; n < bingpai.length; n++) {
            if (bingpai[n] >= 4) continue;
            bingpai[n]++;
            if (f_xiangting(shoupai) < n_xiangting) pai.push(s+n);
            bingpai[n]--;
        }
    }
    return pai;
}

function xiangting(shoupai) {
    return Math.min(
        xiangting_yiban(shoupai),
        xiangting_guoshi(shoupai),
        xiangting_qidui(shoupai)
    );
}

function buildShoupai34(tileArray) { 
    let compensate = 4 - Math.trunc(tileArray.length/3);
    

    const shoupai = {
        _bingpai: {
        m: Array(10).fill(0),
        p: Array(10).fill(0),
        s: Array(10).fill(0),
        z: Array(8).fill(0),
        },
        _fulou: [],
        _zimo: null
    };

    for (const t of tileArray) {
        const s = t[1]; // m p s or honor mapping logic
        const n = parseInt(t[0]);

        shoupai._bingpai[s][n]++;
    }

    for (let i = 0; i < compensate; i++) {
        shoupai._fulou.push("?");
    }

    return shoupai;
}

function getShanten(tileArray) {
    const shoupai = buildShoupai34(tileArray);

    return xiangting(shoupai);
}

function convertToJsonUrl(url) {
  let reportId = null;

  // format:
  // /htmls/report_viewer.html?report_id=XXXXX
  const queryMatch = url.match(/report_id=([^&]+)/);

  if (queryMatch) {
    reportId = queryMatch[1];
  } else {
    // format:
    // /htmls/XXXXX.html
    const pathMatch = url.match(/\/htmls\/([^\/]+)\.html/);

    if (pathMatch) {
      reportId = pathMatch[1];
    }
  }

  if (!reportId) {
    throw new Error("Invalid URL");
  }

  return `https://naga.dmv.nico/reports/${reportId}.json`;
}

async function importNaga(url) {
    try {
        const jsonUrl = convertToJsonUrl(url);

        const response = await fetch(jsonUrl);
        const data = await response.json();

        const tileId = {
            "1m": 0,
            "2m": 1,
            "3m": 2,
            "4m": 3,
            "5m": 4,
            "5mr": 4,
            "6m": 5,
            "7m": 6,
            "8m": 7,
            "9m": 8,
            "1p": 9,
            "2p": 10,
            "3p": 11,
            "4p": 12,
            "5p": 13,
            "5pr": 13,
            "6p": 14,
            "7p": 15,
            "8p": 16,
            "9p": 17,
            "1s": 18,
            "2s": 19,
            "3s": 20,
            "4s": 21,
            "5s": 22,
            "5sr": 22,
            "6s": 23,
            "7s": 24,
            "8s": 25,
            "9s": 26,
            "E": 27,
            "S": 28,
            "W": 29,
            "N": 30,
            "P": 31,
            "F": 32,
            "C": 33,
        }

        const tileId_Mjai = {
            0: "1m",
            1: "2m",
            2: "3m",
            3: "4m",
            4: "5m",
            5: "6m",
            6: "7m",
            7: "8m",
            8: "9m",
            9: "1p",
            10: "2p",
            11: "3p",
            12: "4p",
            13: "5p",
            14: "6p",
            15: "7p",
            16: "8p",
            17: "9p",
            18: "1s",
            19: "2s",
            20: "3s",
            21: "4s",
            22: "5s",
            23: "6s",
            24: "7s",
            25: "8s",
            26: "9s",
            27: "1z",
            28: "2z",
            29: "3z",
            30: "4z",
            31: "5z",
            32: "6z",
            33: "7z",
        }

        const naga_types = data.naga_types;
        const numberOfRounds = data.pred.length;
        const players = {};

        for (const seat in data.player_info.name) {

            players[seat] = {
                name: data.player_info.name[seat],
                final_rank: data.pred.at(-1)[0].info.msg.end_msgs[0].seat2rank[seat] + 1,
                final_score: data.player_info.umaoka[seat],
                reach: 0,
                furo: 0,
                agari: 0,
                dealin: 0,
                dealin_shanten: 0,
                totalAgariPoints: 0,
                totalDealinPoints: 0,
                decisions_count: 0,
                naga_types: naga_types,
                naga_rates: Array(Object.keys(naga_types).length).fill(0),
                naga_scores: [],
                bad_move_count: Array(Object.keys(naga_types).length).fill(0),
                bad_move_rate: [],

                is_reach: false,
            };

        }

        let round_count = -1;
        let state_count = -1;

        for (const round of data.pred) {
            round_count++;
            const furoPlayers = [];
            const hands = [];
            for (let i = 0; i < 4; i++) {
                hands.push([]);
                players[i].is_reach = false;
            }
            const tehais = round[0].info.msg.tehais;
            for (const [index, tehai] of tehais.entries()) {
                for (const tile of tehai) {
                    hands[index].push(tileId_Mjai[tileId[tile]]);
                }
            }

            const dealin_players = [];
            
            state_count = 0;
            for (const state of round) {
                state_count++;
                if (state.info?.msg?.type === "tsumo") {
                    const actor = state.info.msg.actor;
                    const tile = state.info.msg.pai;
                    hands[actor].push(tileId_Mjai[tileId[tile]]);
                }

                if (state.dahai_pred) {
                    const actor = state.info.msg.actor;
                    if (state.info.msg.real_dahai === null || state.info.msg.real_dahai === "?" || state.info.msg.reached === true) {
                        if (state.info.msg.reached === true) {
                            const real_dahai = tileId[state.info.msg.real_dahai];
                            const discardIndex = hands[actor].indexOf(tileId_Mjai[real_dahai]);
                            if (discardIndex > - 1) {
                                hands[actor].splice(discardIndex, 1);
                            }
                        }
                        continue;
                    }

                    const real_dahai = tileId[state.info.msg.real_dahai];
                    const discardIndex = hands[actor].indexOf(tileId_Mjai[real_dahai]);

                    if (discardIndex > - 1) {
                        hands[actor].splice(discardIndex, 1);
                    }

                    const pred_dahais = [];
                    for (const pred_dahai of state.info.msg.pred_dahai) {
                        pred_dahais.push(tileId[pred_dahai]);
                    }
                    
                    const dahai_pred = state.dahai_pred;
                    for (let naga_model_index = 0; naga_model_index < dahai_pred.length; naga_model_index++) {
                        if (dahai_pred[naga_model_index][real_dahai] < 500) {
                            players[actor].bad_move_count[naga_model_index]++;
                        }
                        players[actor].naga_rates[naga_model_index] += dahai_pred[naga_model_index][pred_dahais[naga_model_index]] - dahai_pred[naga_model_index][real_dahai];
                    }

                    players[actor].decisions_count++;
                    
                }

                if (state.info?.msg?.type === "reach") {
                    const actor = state.info.msg.actor;
                    players[actor].reach++;
                    players[actor].is_reach = true;
                }

                if (state.info?.msg?.type === "ankan") {
                    const actor = state.info.msg.actor;
                    for (const consumed_pai of state.info.msg.consumed) {
                        const consumedIndex = hands[actor].indexOf(tileId_Mjai[tileId[consumed_pai]]);
                        if (consumedIndex > - 1) {
                            hands[actor].splice(consumedIndex, 1);
                        }
                    }
                }

                if (state.info?.msg?.type === "chi" || state.info?.msg?.type === "pon" || state.info?.msg?.type === "kan") {
                    const actor = state.info.msg.actor;
                    if (!furoPlayers.includes(actor)) {
                        furoPlayers.push(actor);
                        players[actor].furo++;
                    }
                    for (const consumed_pai of state.info.msg.consumed) {
                        const consumedIndex = hands[actor].indexOf(tileId_Mjai[tileId[consumed_pai]]);
                        if (consumedIndex > - 1) {
                            hands[actor].splice(consumedIndex, 1);
                        }
                    }
                }

                if (state.info?.msg?.end_msgs) {
                    if (state.info.msg.end_msgs[0]?.type === "hora") {
                        if (state.info.msg.end_msgs[0].target != state.info.msg.end_msgs[0].actor) {
                            const dealinActor = state.info.msg.end_msgs[0].target;
                            players[dealinActor].dealin++;
                            players[dealinActor].totalDealinPoints -= state.info.msg.end_msgs[0].deltas[dealinActor];
                            dealin_players.push(dealinActor);
                        }
                        const actor = state.info.msg.end_msgs[0].actor;
                        players[actor].agari++;
                        players[actor].totalAgariPoints += state.info.msg.end_msgs[0].deltas[actor];
                    }
                }
            }

            for (const dealin_player of dealin_players) {
                console.log(`Player ${players[dealin_player].name} dealt in with hand ${hands[dealin_player]} and shanten ${getShanten(hands[dealin_player])}`);
                players[dealin_player].dealin_shanten += getShanten(hands[dealin_player]);

                console.log('\n');
            }
        }

        for (const seat in players) {
            for (const naga_rate of players[seat].naga_rates) {
                players[seat].naga_scores.push(((players[seat].decisions_count * 100 - naga_rate/100) / players[seat].decisions_count).toFixed(1));
            }

            for (const bad_move_count of players[seat].bad_move_count) {
                players[seat].bad_move_rate.push((bad_move_count / players[seat].decisions_count * 100).toFixed(1));
            }
        }

        const Gamma_search = "ガンマ";
        const Gamma_key = Object.keys(naga_types).find(k => naga_types[k] === Gamma_search);

        const Nishiki_search = "ニシキ";
        const Nishiki_Key = Object.keys(naga_types).find(k => naga_types[k] === Nishiki_search);

        const output = [];

        output.push([
          "Final Rank",
          "Name",
          "局數",
          "立直次數",
          "副露次數",
          "和了次數",
          "放銃次數",
          "總和了點",
          "總放銃點",
          "總得點",
          "ガンマ	NAGA度",
          "ガンマ	惡手率",
          "ニシキ	NAGA度",
          "ニシキ	惡手率",
          "平均放銃向聽數",
        ]);

        for (const seat in players) {
          output.push([
            players[seat].final_rank,
            players[seat].name,
            numberOfRounds,
            players[seat].reach,
            players[seat].furo,
            players[seat].agari,
            players[seat].dealin,
            players[seat].totalAgariPoints,
            players[seat].totalDealinPoints,
            players[seat].final_score,
            players[seat].naga_scores[Gamma_key],
            players[seat].bad_move_rate[Gamma_key],
            players[seat].naga_scores[Nishiki_Key],
            players[seat].bad_move_rate[Nishiki_Key],
            (players[seat].dealin > 0) ? (players[seat].dealin_shanten / players[seat].dealin).toFixed(2) : "N/A",
          ]);
        }

        const header = output[0];
        const rows = output.slice(1);
        rows.sort((a, b) => a[0] - b[0]);

        return [header, ...rows];

    } catch (err) {
        console.error(err);
    }
}

importNaga(
    "https://naga.dmv.nico/htmls/report_viewer.html?report_id=8959b223068b738b25ee81b6121f37de1b4366ade4e71a3c8c4282ca85d472a3v2_2&tw=2"
).then(console.log);

