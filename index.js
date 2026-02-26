const net = require('net');

// FIAS 的特殊字元定界符
const STX = '\x02'; // Start of Text
const ETX = '\x03'; // End of Text

const server = net.createServer((socket) => {
    console.log('--- PMS 系統已連線 ---');
    // 設定編碼，避免亂碼
    socket.setEncoding('ascii');

    console.log(`[連線成功] 來自: ${socket.remoteAddress}:${socket.remotePort}`);

    let buffer = '';

    socket.on('data', (data) => {
        console.log(`[收到原始 Buffer]:`, data); // 看看有沒有東西進來
        // 將收到的 Buffer 轉為字串並加入緩存
        buffer += data.toString('ascii');

        // 檢查緩存中是否有完整的訊息 (要有 STX 和 ETX)
        if (buffer.includes(STX) && buffer.includes(ETX)) {
            const start = buffer.indexOf(STX);
            const end = buffer.indexOf(ETX);
            
            // 擷取中間的原始內容
            const rawMessage = buffer.substring(start + 1, end);
            console.log(`[收到原始訊息]: ${rawMessage}`);

            // 處理這條訊息
            handleMessage(rawMessage, socket);

            // 清空已處理的部分
            buffer = buffer.substring(end + 1);
        }
    });
    socket.on('end', () => {
        console.log('--- 收到客戶端斷開請求 (FIN) ---');
    });

    socket.on('error', (err) => {
        console.log(`--- 連線發生錯誤: ${err.message} ---`);
    });

    socket.on('close', (hadError) => {
        console.log(`--- 連線已徹底關閉 (是否因為錯誤: ${hadError}) ---`);
    });
});

server.listen(5001, () => {
    console.log('FIAS Morning Call 接口啟動於 Port 5001');
});

// 封裝發送訊息的方法
function sendFias(content, socket) {
    console.log(`[發送訊息]: ${content}`);
    socket.write(STX + content + ETX);
}

function handleMessage(message, socket) {
    const fields = message.split('|');
    const type = fields[0]; // 取得第一個標籤，判斷是什麼類型的動作

    switch (type) {
        case 'LS': // Link Start (握手)
            console.log('執行握手程序...');
            sendFias('LS|DA260226|TI120000', socket);
            break;

        case 'LA': // Link Alive (心跳)
            sendFias('LA', socket);
            break;

        case 'WR': // Wakeup Request (預約喚醒)
            const data = parseFiasFields(fields);
            console.log(`收到預約：房間 ${data.RN}，時間 ${data.TI}`);
            
            // TODO: 在這裡把資料存入你的資料庫 (MongoDB/MySQL)
            
            // 回覆成功接收 (Wakeup Confirmation)
            sendFias(`WC|RN${data.RN}|ST1`, socket); 
            break;

        default:
            console.log(`忽略不相關的訊息類型: ${type}`);
    }
}

// 輔助函式：將 ['RN101', 'TI0730'] 轉為 { RN: '101', TI: '0730' }
function parseFiasFields(fields) {
    const obj = {};
    fields.slice(1).forEach(f => {
        const key = f.substring(0, 2);
        const value = f.substring(2);
        obj[key] = value;
    });
    return obj;
}