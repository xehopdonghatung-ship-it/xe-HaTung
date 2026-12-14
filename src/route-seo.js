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
