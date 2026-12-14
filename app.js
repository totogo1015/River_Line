function getPastHoursLabels() {
    const now = new Date();
    const arr = [];
    for (let i = 8; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 3 * 3600 * 1000);
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        const hh = String(d.getHours()).padStart(2, '0');
        arr.push(`${mm}/${dd} ${hh}:00`);
    }
    return arr;
}

function getPastMinsLabels() {
    const now = new Date();
    const arr = [];
    for (let i = 8; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 10 * 60 * 1000);
        const hh = String(d.getHours()).padStart(2, '0');
        const mi = String(Math.floor(d.getMinutes() / 10) * 10).padStart(2, '0');
        arr.push(`${hh}:${mi}`);
    }
    return arr;
}

const defaultLabels = {
    min: getPastMinsLabels(),
    hr: getPastHoursLabels()
};

const routesData = {
    beishi: {
        tag: '🚣‍♂️ 區間：北勢溪 思源橋 ➔ 坪林國中 (約9.5km)',
        title: '歷線圖 - 思源橋 (1140H099) - 水位歷線圖',
        basinName: '淡水河水系',
        id: '1140H099',
        fallback: 263.35,
        refLevel: 263.50,
        min: [263.35, 263.35, 263.35],
        hr: [263.35, 263.35, 263.35],
        realLabels: { min: null, hr: null }
    },
    keelung: {
        tag: '🚣‍♂️ 區間：基隆河 大華 ➔ 猴硐 (約7.5km)',
        title: '歷線圖 - 甕仔潭橋 (1140H124) - 水位歷線圖',
        basinName: '淡水河水系',
        id: '1140H124',
        fallback: 77.53,
        refLevel: 77.73,
        min: [77.53, 77.53, 77.53],
        hr: [77.53, 77.53, 77.53],
        realLabels: { min: null, hr: null }
    },
    yufeng: {
        tag: '🚣‍♂️ 區間：玉峰溪 玉峰大橋 ➔ 三光大橋 (約6.8km)',
        title: '歷線圖 - 玉峰(馬利哥灣) (1140H001) - 水位歷線圖',
        basinName: '淡水河水系',
        id: '1140H001',
        fallback: 685.12,
        refLevel: 685.30,
        min: [685.12, 685.12, 685.12],
        hr: [685.12, 685.12, 685.12],
        realLabels: { min: null, hr: null }
    },
    sanguang: {
        tag: '🚣‍♂️ 區間：北橫三光溪（稜角段）',
        title: '歷線圖 - 稜角 (三光溪) - 水位歷線圖',
        basinName: '淡水河水系',
        id: '1140H002',
        fallback: 530.75,
        refLevel: 530.90,
        min: [530.75, 530.75, 530.75],
        hr: [530.75, 530.75, 530.75],
        realLabels: { min: null, hr: null }
    },
    lanyang: {
        tag: '🚣‍♂️ 區間：蘭陽溪 四季民宿 ➔ 獨立山工務段',
        title: '歷線圖 - 家源橋 (蘭陽溪) - 水位歷線圖',
        basinName: '蘭陽溪水系',
        id: '2560H017',
        fallback: 364.75,
        refLevel: 364.90,
        min: [364.75, 364.75, 364.75],
        hr: [364.75, 364.75, 364.75],
        realLabels: { min: null, hr: null }
    },
    shangping: {
        tag: '🚣‍♂️ 區間：上坪溪下段 獵人學校 ➔ 燥樹排水頭伯公',
        title: '歷線圖 - 上坪 (上坪溪) - 水位歷線圖',
        basinName: '頭前溪水系',
        id: '1300H014',
        fallback: 208.65,
        refLevel: 208.80,
        min: [208.65, 208.65, 208.65],
        hr: [208.65, 208.65, 208.65],
        realLabels: { min: null, hr: null }
    }
};

let currentRoute = 'beishi';
let currentTab = 'hr';
let latestTimestamp = '';

function updateRouteHeader(r) {
    document.getElementById('route-tag').innerText = r.tag;
    document.getElementById('station-title').innerText = r.title;
    document.getElementById('ref-water').innerText = `🚩 參考水位：${r.refLevel.toFixed(2)}m`;
    document.getElementById('station-id').innerText = `測站代號：${r.id}（${r.basinName}）`;

    const series = r[currentTab] || r.hr;
    const latestVal = Array.isArray(series) && series.length > 0
        ? Number(series[series.length - 1])
        : r.fallback;

    document.getElementById('live-water').innerText = `${latestVal.toFixed(2)}m`;
    document.getElementById('update-time').innerText = latestTimestamp
        ? `更新：${latestTimestamp}`
        : `基準水情（${r.basinName}）`;
}

function selectRoute(routeKey) {
    currentRoute = routeKey;
    const r = routesData[routeKey];
    if (!r) return;
    updateRouteHeader(r);
    renderChart(currentTab);
}

function renderChart(period) {
    currentTab = period;
    const r = routesData[currentRoute];
    if (!r) return;

    const vals = r[period];
    const labels = (r.realLabels && r.realLabels[period]) ? r.realLabels[period] : defaultLabels[period];
    const refV = r.refLevel;
    const maxV = Math.max(...vals);
    const minV = Math.min(...vals);

    const dec = (maxV - minV) < 0.05 ? 3 : 2;
    document.getElementById('chart-range').innerText = `高: ${maxV.toFixed(dec)} / 低: ${minV.toFixed(dec)}`;

    const svg = document.getElementById('hydro-svg');
    const W = 460, H = 215, padL = 56, padR = 16, padT = 18, padB = 28;
    const cW = W - padL - padR, cH = H - padT - padB;

    const scaleMax = Math.max(maxV, refV);
    const scaleMin = Math.min(minV, refV);
    const rawSpan = scaleMax - scaleMin;
    const pad = rawSpan === 0 ? 0.02 : rawSpan * 0.15;
    const topV = scaleMax + pad;
    const botV = scaleMin - pad;

    let html = '';

    for (let step = 0; step <= 4; step++) {
        const ratio = step / 4;
        const y = padT + cH - ratio * cH;
        const labelV = (botV + ratio * (topV - botV)).toFixed(dec);
        html += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e2e8f0" stroke-width="1"/>`;
        html += `<text x="${padL - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="10" fill="#64748b">${labelV}</text>`;
    }

    const refY = padT + cH - ((refV - botV) / (topV - botV)) * cH;
    html += `<line x1="${padL}" y1="${refY.toFixed(1)}" x2="${W - padR}" y2="${refY.toFixed(1)}" stroke="#ef4444" stroke-dasharray="5 3" stroke-width="1.5"/>`;
    html += `<text x="${W - padR}" y="${(refY - 4).toFixed(1)}" text-anchor="end" font-size="10" font-weight="bold" fill="#dc2626">參考水位: ${refV.toFixed(2)}m</text>`;

    let linePath = '';
    let dotsHtml = '';
    const labelStep = Math.max(1, Math.floor(vals.length / 5));

    for (let i = 0; i < vals.length; i++) {
        const v = Number(vals[i]);
        const l = String(labels[i] ?? '');
        const x = padL + (i / Math.max(1, vals.length - 1)) * cW;
        const y = padT + cH - ((v - botV) / (topV - botV)) * cH;

        linePath += (i === 0 ? 'M ' : ' L ') + `${x.toFixed(1)} ${y.toFixed(1)}`;
        dotsHtml += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.2" fill="#1e567a"><title>${l}: ${v}m</title></circle>`;
        if (i % labelStep === 0 || i === vals.length - 1) {
            dotsHtml += `<text x="${x.toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="9.5" fill="#475569">${l}</text>`;
        }
    }

    html += `<path d="${linePath}" fill="none" stroke="#1e567a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />`;
    html += dotsHtml;

    svg.innerHTML = html;
}

function buildSeries(rawList) {
    if (!Array.isArray(rawList) || rawList.length === 0) {
        return null;
    }

    const minSlice = rawList.slice(-12);
    const minVals = minSlice.map(x => Number(x.v));
    const minLabels = minSlice.map(x => String(x.t || '').slice(-5));

    const hourlyList = rawList.filter(x => typeof x.t === 'string' && x.t.endsWith(':00'));
    let hrSlice = hourlyList.slice(-24);

    if (hrSlice.length < 2) {
        const sampled = [];
        for (let i = 0; i < rawList.length; i += 6) {
            sampled.push(rawList[i]);
        }
        const lastItem = rawList[rawList.length - 1];
        if (lastItem && sampled[sampled.length - 1] !== lastItem) {
            sampled.push(lastItem);
        }
        hrSlice = sampled.slice(-24);
    }

    return {
        min: minVals,
        minLabels,
        hr: hrSlice.map(x => Number(x.v)),
        hrLabels: hrSlice.map(x => x.t)
    };
}

renderChart('hr');

fetch('./history.json?t=' + Date.now())
    .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
    })
    .then(hist => {
        let newestTime = '';
        Object.keys(hist).forEach(key => {
            const arr = hist[key];
            const built = buildSeries(arr);
            if (routesData[key] && built && built.hr.length >= 2) {
                routesData[key].hr = built.hr;
                routesData[key].realLabels.hr = built.hrLabels;
                routesData[key].min = built.min;
                routesData[key].realLabels.min = built.minLabels;
                const last = Array.isArray(arr) && arr.length > 0 ? arr[arr.length - 1] : null;
                if (last?.sid) routesData[key].id = last.sid;
                if (last?.t && last.t > newestTime) newestTime = last.t;
            }
        });
        if (newestTime) latestTimestamp = newestTime;
        updateRouteHeader(routesData[currentRoute]);
        renderChart(currentTab);
    })
    .catch(() => {
        document.getElementById('update-time').innerText = '基準水情（離線模式）';
    });
