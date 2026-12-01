import { IIdName } from "../base/IBase";

export interface IMedicalRight {
	amount: number;
	id: number;
	rights: IIdName;
	type_rights: IIdName;
	year: number;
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
// 				amount: 2000,
// 				createdDate: "",
// 				id: 1,
// 				rights: {
// 					id: 1,
// 					name: "เบิกผู้ป่วยนอกเอกชน"
// 				},
// 				type_rights: {
// 					id: 1,
// 					name: "พนักงาน"
// 				},
// 				updatedDate: "2023-12-12",
// 				year: 2566
// 			},
// 			{
// 				amount: 1100,
// 				createdDate: "",
// 				id: 2,
// 				rights: {
// 					id: 1,
// 					name: "เบิกผู้ป่วยนอกเอกชน"
// 				},
// 				type_rights: {
// 					id: 1,
// 					name: "พนักวาน"
// 				},
// 				updatedDate: "",
// 				year: 2565
// 			}
// 		],
// 		page: 1,
// 		page_size: 1,
// 		total_record: 2
// 	}
// };
