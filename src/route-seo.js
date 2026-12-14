export const routePages = [
 ["Sân bay Cam Ranh","Phan Rang","/xe-san-bay-cam-ranh-phan-rang"],
 ["Phan Rang","Sân bay Cam Ranh","/xe-phan-rang-san-bay-cam-ranh"],
 ["Sân bay Cam Ranh","Vĩnh Hy","/xe-san-bay-cam-ranh-vinh-hy"],
 ["Vĩnh Hy","Sân bay Cam Ranh","/xe-vinh-hy-san-bay-cam-ranh"],
 ["Sân bay Cam Ranh","Ninh Chữ","/xe-san-bay-cam-ranh-ninh-chu"],
 ["Ninh Chữ","Sân bay Cam Ranh","/xe-ninh-chu-san-bay-cam-ranh"]
];
export const routePath = (from,to) => routePages.find(r=>r[0]===from&&r[1]===to)?.[2];
export const routeLinks = (entries=routePages) => `<ul class="route-links">${entries.map(([from,to,path])=>`<li><a href="${path}">Xe ${from} đi ${to}</a></li>`).join("")}</ul>`;

export const destinationMedia = {
 // Origin: Ha Tung Drive asset 1xEjnziUWCjfnm8RAxA_GyOnIuKGY6HYK.
 'Phan Rang': {small:'phan-rang-480-22796cb4.webp',large:'phan-rang-960-e61fce65.webp',height:541,alt:'Trùng Sơn Cổ Tự trên sườn núi trong hành trình khu vực Phan Rang và Ninh Chữ',own:true},
 'Vĩnh Hy': {small:'vinh-hy-480-1b927689.webp',large:'vinh-hy-960-86a14755.webp',alt:'Toàn cảnh vịnh Vĩnh Hy với làng chài và thuyền neo trên vịnh',author:'Karel Bílek',source:'https://commons.wikimedia.org/wiki/File:Vinh_hy_bay.jpg',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/'},
 'Ninh Chữ': {small:'ninh-chu-480-e4dac502.webp',large:'ninh-chu-960-2eba2787.webp',alt:'Ánh nắng buổi sớm trên bãi biển Ninh Chữ',author:'Phương Huy',source:'https://commons.wikimedia.org/wiki/File:B%C3%A3i_bi%E1%BB%83n_Ninh_Ch%E1%BB%AF.JPG',license:'Phạm vi công cộng',licenseUrl:'https://commons.wikimedia.org/wiki/File:B%C3%A3i_bi%E1%BB%83n_Ninh_Ch%E1%BB%AF.JPG'},
 'Sân bay Cam Ranh': {small:'cam-ranh-480-b75d59e5.webp',large:'cam-ranh-960-966bf889.webp',alt:'Mặt tiền nhà ga quốc tế sân bay Cam Ranh nhìn từ đường vào',author:'Ed Crystal',source:'https://commons.wikimedia.org/wiki/File:Cam_Ranh_International_Terminal.jpg',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/'}
};
export const sceneImage = (place, eager=false) => {
 const m=destinationMedia[place] || destinationMedia['Ninh Chữ'];
 return `<img src="/img/${m.large}" srcset="/img/${m.small} 480w, /img/${m.large} 960w" sizes="(max-width:600px) 94vw, (max-width:1000px) 90vw, 820px" width="960" height="${m.height||720}" loading="${eager?'eager':'lazy'}" ${eager?'fetchpriority="high"':''} decoding="async" alt="${m.alt}">`;
};
export const sceneCredit = place => {
 const m=destinationMedia[place] || destinationMedia['Ninh Chữ'];
 if(m.own) return "Ảnh từ kho Hà Tùng · Trùng Sơn Cổ Tự.";
 return `<a href="${m.source}" target="_blank" rel="noopener noreferrer">Ảnh: ${m.author}</a> · <a href="${m.licenseUrl}" target="_blank" rel="noopener noreferrer">${m.license}</a> · Ảnh đã điều chỉnh kích thước.`;
};
export const destinationStories = {
 'Phan Rang': {tag:'PHỐ NHỎ · NHỊP SỐNG ĐỊA PHƯƠNG',title:'Về Phan Rang, thong thả bắt đầu chuyến đi',intro:'Một buổi dạo phố, bữa ăn địa phương hay sáng ra biển Ninh Chữ — Phan Rang phù hợp để anh chị sắp xếp hành trình theo nhịp riêng của mình.',heading:'Để dành thời gian cho miền nắng gió',text:'Nếu muốn tìm hiểu văn hóa Chăm, anh chị có thể thêm tháp Pô Klong Garai vào lịch tham quan. Nếu thích một buổi nhẹ nhàng hơn, chọn dạo biển Ninh Chữ rồi trở lại nơi lưu trú. Các điểm tham quan là gợi ý cho lịch riêng, không mặc định nằm trên chuyến đưa đón sân bay.',source:'https://dsvh.gov.vn/di-tich-kien-truc-nghe-thuat-thap-po-klong-garai-2995',photo:'Phan Rang',caption:'Trùng Sơn Cổ Tự — gợi ý tham quan khi lên lịch khám phá khu vực Phan Rang – Ninh Chữ.'},
 'Ninh Chữ': {tag:'BIỂN ÊM · BUỔI SÁNG THẢNH THƠI',title:'Đến Ninh Chữ, để kỳ nghỉ bắt đầu từ biển',intro:'Không cần lịch trình dày đặc: một buổi đi bộ trên bờ cát, ngắm ánh sáng đầu ngày và trở về khách sạn nghỉ ngơi cũng đủ tạo nên một khoảng thời gian dễ chịu.',heading:'Một khoảng nghỉ bên bờ biển',text:'Ninh Chữ có bờ biển dài, phù hợp cho những buổi dạo bộ và ngắm bình minh. Anh chị có thể kết hợp nghỉ biển với trải nghiệm ẩm thực địa phương. Khi đặt xe, ghi đúng tên nơi lưu trú và vị trí sảnh đón để chuyến đến hoặc rời khách sạn thuận tiện hơn.',source:'https://english.vov.vn/en/travel/discovering-stunning-ninh-chu-beach-in-ninh-thuan-province-404735.vov',photo:'Ninh Chữ',caption:'Ánh sáng ban mai trên biển Ninh Chữ. Ảnh tư liệu, cảnh quan thay đổi theo thời tiết.'},
 'Vĩnh Hy': {tag:'VỊNH XANH · LÀNG CHÀI · ĐƯỜNG BIỂN',title:'Vĩnh Hy, nơi hành trình cũng là một phần kỳ nghỉ',intro:'Mặt vịnh, những con thuyền và sườn núi tạo nên một khung cảnh rất riêng. Hãy dành cho chuyến đi một chút thong thả để cảm nhận cảnh quan và nhịp sống của làng chài.',heading:'Ngắm vịnh, rồi chọn trải nghiệm của riêng mình',text:'Vĩnh Hy gợi mở nhiều cách tận hưởng kỳ nghỉ: ngắm cảnh vịnh, khám phá làng chài hoặc tìm hiểu hoạt động trên biển từ đơn vị tổ chức tại địa phương. Nếu muốn thêm điểm dừng dọc đường, anh chị gửi trước lịch trình để Hà Tùng tư vấn đường đi, thời gian và giá phù hợp.',source:'https://www.vietnamairlines.com/vn/en/plan-book/travel/travel-guide/vinh-vinh-hy',photo:'Vĩnh Hy',caption:'Góc nhìn xuống vịnh Vĩnh Hy và khu làng chài. Ảnh tư liệu giới thiệu điểm đến.'}
};
