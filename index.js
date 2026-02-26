const fias = require('./fias');

const server = fias.createServer((msg, conn) => {
switch (msg.type) {
    case 'LS':
        console.log('執行握手程序...');
        conn.send('LS|DA260226|TI120000');
        break;

    case 'LA':
        conn.send('LA');
        break;

    case 'WR':
        console.log(`收到預約：房間 ${msg.fields.RN}，時間 ${msg.fields.TI}`);
        // TODO: 在這裡把資料存入你的資料庫 (MongoDB/MySQL)
        conn.send(`WC|RN${msg.fields.RN}|ST1`);
        break;

    default:
        console.log(`忽略不相關的訊息類型: ${msg.type}`);
}
});

server.listen(5001, () => {
    console.log('FIAS Morning Call 接口啟動於 Port 5001');
});
