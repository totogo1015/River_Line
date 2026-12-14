import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const TARGET_URL = 'https://web.wra.gov.tw/HyInfo/HydroInfoWeb/hydro/realtime/LE?mode=realtime&timeType=hh';

const STATIONS = {
    beishi: '1140H099',    // 思源橋
    keelung: '1140H124',   // 甕仔潭橋
    yufeng: '1140H001',    // 玉峰(馬利哥灣)
    sanguang: '1140H002',  // 稜角
    lanyang: '2560H017',   // 家源橋
    shangping: '1300H014'  // 上坪
};

function formatDateParam(date) {
    // 轉為台北時間 YYYY-MM-DD HH:mm:ss
    const parts = new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'Asia/Taipei',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    }).format(date);
    return parts.replace(' ', '+');
}

function formatShortTime(isoStr) {
    // "2026-12-03T04:10:00" -> "12-03 04:10"
    if (!isoStr || typeof isoStr !== 'string') return '';
    return isoStr.replace('T', ' ').slice(5, 16);
}

async function run() {
    const browser = await chromium.launch({
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage'
        ]
    });

    const context = await browser.newContext({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        locale: 'zh-TW',
        timezoneId: 'Asia/Taipei',
        viewport: { width: 1440, height: 900 }
    });

    const page = await context.newPage();

    console.log('開啟水文資訊網建立工作階段...');
    await page.goto(TARGET_URL, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);

    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 3600 * 1000);
    const startStr = formatDateParam(yesterday);
    const endStr = formatDateParam(now);

    let existingHistory = {};
    try {
        const raw = await fs.readFile('history.json', 'utf-8');
        existingHistory = JSON.parse(raw);
    } catch {
        existingHistory = {};
    }

    for (const [routeKey, stationId] of Object.entries(STATIONS)) {
        const apiUrl = `https://web.wra.gov.tw/HyInfo/HydroInfoApi/api/client/hydro/WaterLevel/GetHisInfos?StationID=${encodeURIComponent(stationId)}&StartDate=${startStr}&EndDate=${endStr}`;

        try {
            const result = await page.evaluate(async (url) => {
                const res = await fetch(url, { credentials: 'include' });
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return await res.json();
            }, apiUrl);

            if (result && result.Success && Array.isArray(result.Data)) {
                const parsed = result.Data
                    .filter(item => item && item.Datetime && item.Value !== null && item.Value !== undefined && !Number.isNaN(Number(item.Value)))
                    .map(item => ({
                        t: formatShortTime(item.Datetime),
                        v: Number(item.Value),
                        sid: stationId
                    }))
                    .filter(item => item.t.length >= 11);

                // 依時間去重並保留最近 144 筆（約 24 小時每 10 分鐘一筆）
                const mapByTime = new Map();
                const prevList = Array.isArray(existingHistory[routeKey]) ? existingHistory[routeKey] : [];
                for (const p of prevList) {
                    if (p && p.t) mapByTime.set(p.t, p);
                }
                for (const p of parsed) {
                    mapByTime.set(p.t, p);
                }

                existingHistory[routeKey] = Array.from(mapByTime.values())
                    .sort((a, b) => a.t.localeCompare(b.t))
                    .slice(-144);

                console.log(`[OK] ${routeKey} (${stationId}) 取得 ${parsed.length} 筆，累積 ${existingHistory[routeKey].length} 筆`);
            } else {
                console.log(`[WARN] ${routeKey} (${stationId}) 回傳無有效 Data`);
            }
        } catch (err) {
            console.log(`[ERR] ${routeKey} (${stationId}) 抓取失敗:`, err.message);
        }
    }

    await fs.writeFile('history.json', JSON.stringify(existingHistory, null, 2), 'utf-8');
    console.log('已更新 history.json！');

    await browser.close();
}

run().catch((err) => {
    console.error('執行失敗:', err);
    process.exit(1);
});
