import { fares, quoteMoney } from "./common.js";
import { footer } from "./ui.js";
const section = (title, text) => `<section><h2>${title}</h2><p>${text}</p></section>`;
const layout = (title, intro, sections) => `<article class="wrap policy"><h1>${title}</h1><p>${intro}</p>${sections.map(x=>section(...x)).join("")}<p><a class="primary" href="/#book">Yêu cầu đặt xe</a> <a href="tel:+84522037037">Gọi 0522 037 037</a></p>${footer}</article>`;
export const contentPages = [
{path:"/bao-mat", title:"Chính sách bảo mật thông tin | Hà Tùng", desc:"Cách Hà Tùng sử dụng thông tin đặt xe, lưu lịch sử trên thiết bị, chuyển thông tin điều xe qua Telegram và tiếp nhận yêu cầu về dữ liệu.", body:layout("Chính sách bảo mật", "Áp dụng cho website và hệ thống đặt xe Hà Tùng. Cập nhật ngày 13/12/2026.", [
["Thông tin sử dụng", "Khi gửi yêu cầu, khách cung cấp họ tên, số điện thoại, điểm đón, điểm đến, thời gian và các ghi chú cần thiết. Chỉ cung cấp thông tin phục vụ chuyến đi; không gửi mật khẩu, mã OTP hoặc thông tin ngân hàng nhạy cảm."],
["Mục đích xử lý", "Thông tin được dùng để liên hệ báo giá, xác nhận lịch xe, bố trí tài xế, hỗ trợ hành trình và đối soát đơn. Gửi yêu cầu chưa đồng nghĩa chuyến xe đã được xác nhận."],
["Nơi xử lý và người tiếp nhận", "Đơn được xử lý trong hệ thống Cloudflare và chuyển tới kênh Telegram của bộ phận điều xe. Nhân sự điều hành và tài xế được phân công nhận thông tin cần thiết cho chuyến đi. Các nhà cung cấp hạ tầng có thể xử lý dữ liệu tại nhiều quốc gia theo cơ chế vận hành của họ."],
["Dữ liệu trên thiết bị và liên kết ngoài", "Trình duyệt lưu mã thiết bị ngẫu nhiên và tài nguyên để hỗ trợ tra cứu chuyến, tải trang. Nếu dùng chung máy, chọn Quên lịch sử trên máy. Thao tác này không xóa đơn đã gửi. Khi mở Google Maps hoặc Zalo, dịch vụ tương ứng áp dụng chính sách riêng; liên kết Maps có thể chứa địa danh của tuyến."],
["Đo lường truy cập", "Website sử dụng Google Analytics 4 để đo lượt xem trang và các thao tác gọi điện, mở đặt xe, gửi yêu cầu thành công. Mã đo lường không gửi tên, số điện thoại, địa chỉ đón trả, ghi chú hay mã đơn; địa chỉ trang gửi đo lường được bỏ phần truy vấn và dấu #. Google có thể xử lý thông tin thiết bị, cookie và truy cập theo chính sách của dịch vụ."],
["Lưu giữ và bảo vệ", "Hà Tùng lưu thông tin phục vụ điều xe, hỗ trợ và đối soát theo nhu cầu vận hành và nghĩa vụ áp dụng. Không công khai đơn đặt xe. Không có phương thức truyền hoặc lưu trữ nào bảo đảm an toàn tuyệt đối."],
["Yêu cầu về thông tin", "Gọi 0522 037 037 để đề nghị xem lại, sửa, xóa thông tin hoặc rút lại sự đồng ý. Hà Tùng kiểm tra danh tính người yêu cầu và phạm vi có thể xử lý; một số thông tin có thể cần giữ để giải quyết giao dịch hoặc nghĩa vụ áp dụng. Rút lại đồng ý có thể ảnh hưởng khả năng tiếp tục bố trí chuyến."],
["Liên hệ", "Hà Tùng Xe Hợp Đồng — 62/1 Hải Thượng Lãn Ông, TDP 21, phường Phan Rang, Khánh Hòa. Điện thoại: 0522 037 037."]])},
{path:"/dieu-khoan", title:"Điều khoản đặt xe và sử dụng dịch vụ | Hà Tùng", desc:"Thông tin về yêu cầu đặt xe, xác nhận lịch trình, giá tham khảo, thanh toán, thay đổi và hủy chuyến xe Hà Tùng.", body:layout("Điều khoản sử dụng và đặt xe", "Vui lòng đọc trước khi gửi yêu cầu đặt xe. Cập nhật ngày 13/12/2026.", [
["Gửi yêu cầu và xác nhận chuyến", "Khách cung cấp thông tin liên hệ và hành trình chính xác. Thông báo gửi yêu cầu thành công xác nhận hệ thống đã tiếp nhận; chuyến chỉ được chốt sau khi Hà Tùng liên hệ xác nhận lịch, loại xe và giá."],
["Giá tham khảo", "Giá trên website là giá tham khảo một chiều theo tuyến và loại xe. Điểm đón trả cụ thể, hành trình nhiều điểm, thời gian chờ, khứ hồi hoặc yêu cầu riêng có thể ảnh hưởng báo giá. Hà Tùng xác nhận tổng giá và các khoản bao gồm, phát sinh trước khi khách đồng ý."],
["Thanh toán", "Hình thức, thời điểm thanh toán và tiền cọc nếu có được thống nhất khi xác nhận chuyến. Chỉ chuyển tiền sau khi kiểm tra thông tin người nhận qua số liên hệ chính thức. Không cung cấp OTP hoặc mật khẩu ngân hàng cho tài xế hay bộ phận điều xe."],
["Thay đổi và hủy chuyến", "Liên hệ 0522 037 037 sớm khi cần đổi giờ, tuyến hoặc hủy. Khả năng bố trí lại, chi phí phát sinh và việc hoàn tiền nếu có được xem xét theo thỏa thuận đã xác nhận và tình trạng chuyến. Website không áp dụng một mức phí hủy cố định cho mọi đơn."],
["Hành khách và hành lý", "Thông báo số khách, hành lý và nhu cầu hỗ trợ trước chuyến để bố trí xe phù hợp. Không yêu cầu chở quá số người được phép hoặc hàng hóa bị cấm. Tuân thủ hướng dẫn an toàn và bảo quản tài sản cá nhân."],
["Chậm chuyến và hỗ trợ", "Nếu chuyến bay, giao thông hoặc thời tiết làm thay đổi hành trình, khách và Hà Tùng cần thông báo sớm để thống nhất phương án. Khi có phản ánh, cung cấp mã đơn và thông tin chuyến qua số liên hệ chính thức để kiểm tra, giải quyết theo thỏa thuận và quy định áp dụng."],
["Thông tin cá nhân", 'Việc sử dụng dữ liệu phục vụ đặt xe được trình bày tại <a href="/bao-mat">Chính sách bảo mật</a>.']])},
{path:"/dich-vu", title:"Dịch vụ xe sân bay, du lịch và liên tỉnh | Hà Tùng", desc:"Xe riêng 5 và 7 chỗ Hà Tùng: sân bay Cam Ranh, Phan Rang, Ninh Chữ, Vĩnh Hy, ga Tháp Chàm và hành trình liên tỉnh theo yêu cầu.", body:layout("Dịch vụ xe Hà Tùng", "Xe riêng 5 và 7 chỗ, đón trả theo lịch hẹn tại Phan Rang và các tuyến phục vụ. Liên hệ để kiểm tra lịch xe và báo giá.", [
["Đưa đón sân bay Cam Ranh", "Phục vụ hai chiều sân bay Cam Ranh – Phan Rang, Ninh Chữ và Vĩnh Hy. Khi đặt, cung cấp giờ đón, ga đến và mã chuyến bay nếu có để điều hành thống nhất điểm hẹn."],
["Xe tại Phan Rang và ga Tháp Chàm", "Nhận yêu cầu di chuyển tại Phan Rang, đón trả ga Tháp Chàm và các địa chỉ cụ thể. Có thể nhập trực tiếp địa chỉ nếu không có trong danh sách gợi ý."],
["Du lịch Ninh Chữ – Vĩnh Hy", "Bố trí xe cho lịch trình Ninh Chữ, Vĩnh Hy và các điểm tham quan theo yêu cầu. Gửi danh sách điểm dừng và thời gian dự kiến để được tư vấn xe, báo giá phù hợp."],
["Xe hợp đồng liên tỉnh", "Nhận yêu cầu hành trình Nha Trang, Đà Lạt, Mũi Né và tuyến liên tỉnh khác trong khả năng bố trí. Khứ hồi, nhiều điểm dừng và thời gian chờ cần được xác nhận riêng."],
["Các tuyến sân bay thường được hỏi", '<a href="/xe-san-bay-cam-ranh-phan-rang">Cam Ranh – Phan Rang</a> · <a href="/xe-phan-rang-san-bay-cam-ranh">Phan Rang – Cam Ranh</a> · <a href="/xe-san-bay-cam-ranh-vinh-hy">Cam Ranh – Vĩnh Hy</a>'],
["Chọn xe và tra giá", 'Chọn xe 5 hoặc 7 chỗ theo số khách và hành lý. Xem <a href="/bang-gia">bảng giá tham khảo</a>; tổng giá được xác nhận trước chuyến đi.'],
["Quy trình đặt xe", "Chọn hành trình và ngày giờ, nhập tên cùng số điện thoại, rồi gửi yêu cầu. Hà Tùng liên hệ xác nhận lịch và giá trước khi bố trí xe. Cần đi gấp, gọi 0522 037 037 để kiểm tra xe sẵn có."]])}
];

const airportRoutes = [
 ["/xe-san-bay-cam-ranh-phan-rang","Sân bay Cam Ranh","Phan Rang","Đón tại sân bay Cam Ranh","Anh chị cho biết ga đến, mã chuyến bay và giờ dự kiến hạ cánh. Bộ phận điều xe sẽ liên hệ thống nhất điểm hẹn; vui lòng giữ điện thoại để nhận hướng dẫn khi đến."],
 ["/xe-phan-rang-san-bay-cam-ranh","Phan Rang","Sân bay Cam Ranh","Đón tại Phan Rang","Anh chị nhập địa chỉ đón cụ thể, giờ bay và ga đi. Hà Tùng sẽ trao đổi giờ đón phù hợp với lịch trình; thời gian di chuyển còn phụ thuộc điểm đón và tình hình giao thông."],
 ["/xe-san-bay-cam-ranh-vinh-hy","Sân bay Cam Ranh","Vĩnh Hy","Đón sân bay, trả tại Vĩnh Hy","Vui lòng ghi tên nơi lưu trú và địa chỉ trả khách ở Vĩnh Hy. Nếu muốn dừng tham quan dọc đường, hãy gửi trước các điểm dừng để Hà Tùng tư vấn lịch xe và giá riêng."]
];
for (const [path, from, to, heading, advice] of airportRoutes) {
 const fare=fares.find(r=>r[0]===from&&r[1]===to);
 const name=`Xe ${from} đi ${to}`;
 contentPages.push({path,title:`${name} 5 và 7 chỗ | Hà Tùng`,desc:`Đặt xe riêng ${from} đi ${to} cùng Hà Tùng. Chọn xe 5 hoặc 7 chỗ, xem giá tham khảo và gửi địa chỉ đón trả để xác nhận lịch xe.`,body:layout(name,"Xe riêng theo lịch hẹn, phục vụ hành trình của anh chị và gia đình. Hà Tùng liên hệ xác nhận xe và giá trước chuyến đi.",[
 [heading,advice],
 ["Giá tham khảo",fare?`Xe 5 chỗ: ${quoteMoney(fare[2])}. Xe 7 chỗ: ${quoteMoney(fare[3])}. Đây là giá tham khảo một chiều; vui lòng cho biết địa chỉ đón trả, thời gian và các yêu cầu riêng để Hà Tùng xác nhận tổng giá.`:"Anh chị để lại thông tin nhé, Hà Tùng sẽ tư vấn giá phù hợp với hành trình trước khi anh chị quyết định đặt xe."],
 ["Chọn xe phù hợp","Thông báo số khách và số lượng vali để được tư vấn xe 5 hoặc 7 chỗ. Với trẻ nhỏ, hành lý lớn hoặc nhu cầu hỗ trợ riêng, vui lòng trao đổi trước để Hà Tùng kiểm tra khả năng bố trí."],
 ["Khứ hồi và thay đổi lịch","Nếu cần cả chiều về, hãy cung cấp ngày giờ cho từng chiều. Khi đổi lịch bay hoặc điểm hẹn, liên hệ sớm qua 0522 037 037 để kiểm tra lịch xe và thống nhất phương án."],
 ["Cách đặt xe",'Chọn hành trình, nhập tên và số điện thoại rồi gửi yêu cầu. Hà Tùng sẽ gọi lại xác nhận. Anh chị có thể xem <a href="/bang-gia">bảng giá tham khảo</a>, <a href="/dich-vu">dịch vụ</a> và <a href="/dieu-khoan">điều khoản đặt xe</a>.']
 ])});
}
