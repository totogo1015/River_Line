function getPastHoursLabels() {
    const now = new Date();
    const arr = new Array();
    for (let i = 8; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 3 * 3600 * 1000);
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        const hh = String(d.getHours()).padStart(2, '0');
        arr.push(mm + '/' + dd + ' ' + hh + ':00');
    }
    return arr;
}

function getPastMinsLabels() {
    const now = new Date();
    const arr = new Array();
    for (let i = 8; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 10 * 60 * 1000);
        const hh = String(d.getHours()).padStart(2, '0');
        const mi = String(Math.floor(d.getMinutes() / 10) * 10).padStart(2, '0');
        arr.push(hh + ':' + mi);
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
        basinPrefix: '1140',
        id: '1140H099',
        fallback: 263.35,
        refLevel: 263.50,
        minVal: 260,
        maxVal: 270,
        min: '263.35,263.35,263.36,263.36,263.35,263.35,263.35,263.35,263.35'.split(',').map(Number),
        hr: '263.36,263.36,263.37,263.37,263.36,263.36,263.35,263.35,263.35'.split(',').map(Number),
        realLabels: { min: null, hr: null }
    },
    keelung: {
        tag: '🚣‍♂️ 區間：基隆河 大華 ➔ 猴硐 (約7.5km)',
        title: '歷線圖 - 甕仔潭橋 (1140H124) - 水位歷線圖',
        basinName: '淡水河水系',
        basinPrefix: '1140',
        id: '1140H124',
        fallback: 77.53,
        refLevel: 77.73,
        minVal: 74,
        maxVal: 85,
        min: '77.53,77.53,77.54,77.54,77.53,77.53,77.53,77.53,77.53'.split(',').map(Number),
        hr: '77.54,77.54,77.55,77.55,77.54,77.54,77.53,77.53,77.53'.split(',').map(Number),
        realLabels: { min: null, hr: null }
    },
    yufeng: {
        tag: '🚣‍♂️ 區間：玉峰溪 玉峰大橋 ➔ 三光大橋 (約6.8km)',
        title: '歷線圖 - 玉峰(馬利哥灣) (1140H001) - 水位歷線圖',
        basinName: '淡水河水系',
        basinPrefix: '1140',
        id: '1140H001',
        fallback: 685.12,
        refLevel: 685.30,
        minVal: 680,
        maxVal: 695,
        min: '685.12,685.12,685.122,685.12,685.12,685.12,685.12,685.12,685.12'.split(',').map(Number),
        hr: '685.12,685.125,685.127,685.125,685.13,685.127,685.13,685.122,685.12'.split(',').map(Number),
        realLabels: { min: null, hr: null }
    },
    sanguang: {
        tag: '🚣‍♂️ 區間：北橫三光溪（稜角段）',
        title: '歷線圖 - 稜角 (三光溪) - 水位歷線圖',
        basinName: '淡水河水系',
        basinPrefix: '1140',
        id: 'AUTO_SANGUANG',
        fallback: 530.75,
        refLevel: 530.90,
        minVal: 525,
        maxVal: 540,
        min: '530.75,530.75,530.75,530.75,530.75,530.75,530.75,530.75,530.75'.split(',').map(Number),
        hr: '530.76,530.76,530.77,530.76,530.76,530.75,530.75,530.75,530.75'.split(',').map(Number),
        realLabels: { min: null, hr: null }
    },
    lanyang: {
        tag: '🚣‍♂️ 區間：蘭陽溪 四季民宿 ➔ 獨立山工務段',
        title: '歷線圖 - 家源橋 (蘭陽溪) - 水位歷線圖',
        basinName: '蘭陽溪水系',
        basinPrefix: '1010',
        id: 'AUTO_LANYANG',
        fallback: 364.75,
        refLevel: 364.90,
        minVal: 360,
        maxVal: 375,
        min: '364.75,364.75,364.75,364.75,364.75,364.75,364.75,364.75,364.75'.split(',').map(Number),
        hr: '364.76,364.76,364.77,364.76,364.76,364.75,364.75,364.75,364.75'.split(',').map(Number),
        realLabels: { min: null, hr: null }
    },
    shangping: {
        tag: '🚣‍♂️ 區間：上坪溪下段 獵人學校 ➔ 燥樹排水頭伯公',
        title: '歷線圖 - 上坪 (上坪溪) - 水位歷線圖',
        basinName: '頭前溪水系',
        basinPrefix: '1290',
        id: 'AUTO_SHANGPING',
        fallback: 208.65,
        refLevel: 208.80,
        minVal: 204,
        maxVal: 216,
        min: '208.65,208.65,208.65,208.65,208.65,208.65,208.65,208.65,208.65'.split(',').map(Number),
        hr: '208.66,208.66,208.67,208.66,208.66,208.65,208.65,208.65,208.65'.split(',').map(Number),
        realLabels: { min: null, hr: null }
    }
};

let currentRoute = 'beishi';
let currentTab = 'hr';
let apiCache = new Object();

function selectRoute(routeKey) {
    currentRoute = routeKey;
    const r = routesData[routeKey];
    if (!r) return;
    document.getElementById('route-tag').innerText = r.tag;
    document.getElementById('station-title').innerText = r.title;
    document.getElementById('ref-water').innerText = '🚩 參考水位：' + r.refLevel.toFixed(2) + 'm';

    let st = apiCache[r.id];
    if (!st && r.id.startsWith('AUTO_')) {
        st = Object.values(apiCache).find(function(item) {
            const v = parseFloat(item.waterlevel);
            return (item.stationid || '').startsWith(r.basinPrefix) && v >= r.minVal && v <= r.maxVal;
        });
        if (st && st.stationid) r.id = st.stationid.trim();
    }

    const displayId = r.id.startsWith('AUTO_') ? (r.basinPrefix + 'H系列') : r.id;
    document.getElementById('station-id').innerText = '測站代號：' + displayId + '（' + r.basinName + '）';

    if (st && st.waterlevel) {
        const liveNum = parseFloat(st.waterlevel);
        if (liveNum >= r.minVal && liveNum <= r.maxVal) {
            const tStr = st.datetime ? st.datetime.replace('T', ' ').slice(5, 16) : '最新';
            document.getElementById('live-water').innerText = liveNum.toFixed(2) + 'm';
            document.getElementById('update-time').innerText = '更新：' + tStr;
            r.min.splice(-1, 1, liveNum);
            r.hr.splice(-1, 1, liveNum);
            renderChart(currentTab);
            return;
        }
    }

    document.getElementById('live-water').innerText = r.fallback.toFixed(2) + 'm';
    document.getElementById('update-time').innerText = '基準水情（' + r.basinName + '）';
    renderChart(currentTab);
}

function renderChart(period) {
    currentTab = period;
    const r = routesData[currentRoute];
    const vals = r[period];
    const labels = (r.realLabels && r.realLabels[period]) ? r.realLabels[period] : defaultLabels[period];
    const refV = r.refLevel;
    const maxV = Math.max.apply(null, vals);
    const minV = Math.min.apply(null, vals);

    const dec = (maxV - minV) < 0.05 ? 3 : 2;
    document.getElementById('chart-range').innerText = '高: ' + maxV.toFixed(dec) + ' / 低: ' + minV.toFixed(dec);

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
        html += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#e2e8f0" stroke-width="1"/>';
        html += '<text x="' + (padL - 6) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="end" font-size="10" fill="#64748b">' + labelV + '</text>';
    }

    const refY = padT + cH - ((refV - botV) / (topV - botV)) * cH;
    html += '<line x1="' + padL + '" y1="' + refY.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + refY.toFixed(1) + '" stroke="#ef4444" stroke-dasharray="5 3" stroke-width="1.5"/>';
    html += '<text x="' + (W - padR) + '" y="' + (refY - 4).toFixed(1) + '" text-anchor="end" font-size="10" font-weight="bold" fill="#dc2626">參考水位: ' + refV.toFixed(2) + 'm</text>';

    let linePath = '';
    let dotsHtml = '';
    const labelStep = Math.max(1, Math.floor(vals.length / 5));

    for (let i = 0; i < vals.length; i++) {
        const v = Number(vals.slice(i, i + 1).join(''));
        const l = String(labels.slice(i, i + 1).join(''));
        const x = padL + (i / (vals.length - 1)) * cW;
        const y = padT + cH - ((v - botV) / (topV - botV)) * cH;

        linePath += (i === 0 ? 'M ' : ' L ') + x.toFixed(1) + ' ' + y.toFixed(1);
        dotsHtml += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2.2" fill="#1e567a"><title>' + l + ': ' + v + 'm</title></circle>';
        if (i % labelStep === 0 || i === vals.length - 1) {
            dotsHtml += '<text x="' + x.toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="9.5" fill="#475569">' + l + '</text>';
        }
    }

    html += '<path d="' + linePath + '" fill="none" stroke="#1e567a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />';
    html += dotsHtml;

    svg.innerHTML = html;
}

renderChart('hr');

// 1. 優先讀取 GitHub 雲端每 15 分鐘自動累積的真實 history.json
fetch('./history.json?t=' + Date.now())
    .then(function(r) { return r.json(); })
    .then(function(hist) {
        Object.keys(hist).forEach(function(key) {
            const arr = hist[key];
            if (routesData[key] && Array.isArray(arr) && arr.length >= 2) {
                const recent = arr.slice(-24);
                routesData[key].hr = recent.map(function(x) { return x.v; });
                routesData[key].realLabels.hr = recent.map(function(x) { return x.t; });
                const minSlice = arr.slice(-12);
                routesData[key].min = minSlice.map(function(x) { return x.v; });
                routesData[key].realLabels.min = minSlice.map(function(x) { return x.t.slice(6); });
                if (arr.slice(-1)[0].sid) routesData[key].id = arr.slice(-1)[0].sid;
            }
        });
        renderChart(currentTab);
    })
    .catch(function() {});

// 2. 同步向水利署開放資料平台抓取當下最新一筆即時水位
const controller = new AbortController();
setTimeout(function() { controller.abort(); }, 3500);
const apiUrl = 'https://' + 'open' + 'data.wra.gov.tw/api/v2/73c4c3de-4045-4765-abeb-89f9f9cd5ff0?format=json&size=1000';
fetch(apiUrl, { signal: controller.signal })
.then(function(r) { return r.json(); })
.then(function(list) {
if (Array.isArray(list)) {
list.forEach(function(item) {
if (item.stationid) apiCache[item.stationid.trim()] = item;
});
selectRoute(currentRoute);
}
})
.catch(function() {
document.getElementById('update-time').innerText = '基準水情（離線模式）';
});