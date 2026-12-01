import { IIdName } from "../base/IBase";

export interface IMedicalTreatmentRight {
	id: number;
	amount: number;
	rights: IIdName;
	type_rights: IIdName;
}

// NOTE: example from postman
// API: {{mea}}/v1/master/list-referral-welfare?word&page=0&per_page=3
// at: Wed, 11 Oct 2023 14:06:45 GMT
// const example = {
// 	code: 20000,
// 	message: "Success",
// 	data: {
// 		items: [
// 			{
// 				amount: 1500,
// 				id: 1,
// 				rights: {
// 					id: 1,
// 					name: "ค่าห้อง/ค่าอาหาร"
// 				},
// 				type_rights: {
// 					id: 1,
// 					name: "พนักงาน"
// 				}
// 			},
// 			{
// 				amount: 1100,
// 				id: 2,
// 				rights: {
// 					id: 2,
// 					name: "ค่าล้างไต"
// 				},
// 				type_rights: {
// 					id: 2,
// 					name: "ครอบครัว"
// 				}
// 			},
// 			{
// 				amount: 2000,
// 				id: 3,
// 				rights: {
// 					id: 1,
// 					name: "ค่าห้อง/ค่าอาหาร"
// 				},
// 				type_rights: {
// 					id: 1,
// 					name: "พนักงาน"
// 				}
// 			}
// 		],
// 		page: 0,
// 		page_size: 2,
// 		total_record: 5
// 	}
// };
