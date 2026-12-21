const assert = require('node:assert/strict');
const {test} = require('node:test');
const {resultOf} = require('../tools/dot-pha/cli.cjs');

const before = {realm:1,life:1,time:1000,lines:[]};
const after = {realm:2,stage:0,life:1,time:1001,cultivation:0,injury:0,grades:{2:'ha'},
  lines:['Đột phá thành công! Bước vào Trúc Cơ Sơ kỳ, hạ phẩm đạo cơ. Thọ nguyên đổi.']};

test('Đọc phẩm từ kết quả đã đạt, không từ khoảng phẩm xem trước',()=>{
  const row=resultOf(before,after);
  assert.equal(row.ketQua,'thanh');
  assert.equal(row.pham,'ha');
  assert.equal(row.tenKetQua,'Trúc Cơ Sơ kỳ, hạ phẩm đạo cơ');
  const named=resultOf({...before,realm:2},{...after,realm:3,grades:{3:'thuong'},
    lines:['Đột phá thành công! Bước vào Kết Đan Sơ kỳ, Kim Đan Thượng Phẩm.']});
  assert.equal(named.tenKetQua,'Kết Đan Sơ kỳ, Kim Đan Thượng Phẩm');
  assert.throws(()=>resultOf(before,{...after,grades:{},lines:after.lines}));
});

test('Giữ trạng thái chưa xác định khi đứt luồng hoặc chỉ có thông báo cũ',()=>{
  for (const changed of [{pending:'combat'},{ended:true},{life:2},{time:1000},{lines:[]},{interruptions:['Đang xung kích thì bên ngoài có động']}])
    assert.throws(()=>resultOf(before,{...after,...changed}));
  assert.throws(()=>resultOf({...before,lines:after.lines},after));
});

test('Bại không lấy phẩm cũ làm phẩm mới',()=>{
  const row=resultOf(before,{...after,realm:1,grades:{1:'trung'},
    lines:['Đột phá thất bại, tu vi hao tổn, cần thời gian hồi phục.']});
  assert.equal(row.ketQua,'bai');
  assert.equal(row.pham,null);
});
