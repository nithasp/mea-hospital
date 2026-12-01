export interface IDevice {
	id: number;
	device_amount: number;
	device_code: string;
	device_name: string;
	withdrawal_cycle: number;
}

// NOTE: example from postman
// API: http://api-dev-mea-hos.wisdomcloud.net/v1/master/list-medical-rights?page=1&per_page=10
// at: Wed, 20 Dec 2023 15:42:34 GMT
// const example = {
// 	code: 20000,
// 	message: "Success",
// 	data: {
// 		items: [
// 			{
// 				createdDate: "2023-12-16",
// 				device_amount: 3000,
// 				device_code: "D1 แก้ไข",
// 				device_name: "เตียง แก้ไข",
// 				id: 1,
// 				updatedDate: "2023-12-16",
// 				withdrawal_cycle: 8
// 			}
// 		],
// 		page: 1,
// 		page_size: 1,
// 		total_record: 1
// 	}
// };
