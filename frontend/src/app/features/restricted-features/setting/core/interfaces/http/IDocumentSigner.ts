import { IIdName } from "../base/IBase";

export interface IDocumentSigner {
	id: number;
	name: string;
	position: string;
	work_type: IIdName;
	phoneNumber: string;
}

// NOTE: example from postman
// API: {{mea}}/v1/master/list-signatory
// at: Wed, 11 Oct 2023 19:57:01 GMT
// const example = {
// 	code: 20000,
// 	message: "Success",
// 	data: {
// 		items: [
// 			{
// 				id: 1,
// 				name: "ผู้ลงนามงานใบส่งตัว 3 new",
// 				position: "พนักงานทั่วไป",
// 				work_type: {
// 					id: 1,
// 					name: "ใบส่งตัว"
// 				}
// 			},
// 			{
// 				id: 2,
// 				name: "ผู้ลงนามงานใบส่งตัว 3 new",
// 				position: "พนักงานทั่วไป",
// 				work_type: {
// 					id: 1,
// 					name: "ใบส่งตัว"
// 				}
// 			},
// 			{
// 				id: 3,
// 				name: "ผู้ลงนามงานใบส่งตัว 1 new",
// 				position: "พนักงานทั่วไป",
// 				work_type: {
// 					id: 1,
// 					name: "ใบส่งตัว"
// 				}
// 			},
// 			{
// 				id: 4,
// 				name: "ผู้ลงนามงานใบส่งตัว 2 new",
// 				position: "พนักงานทั่วไป",
// 				work_type: {
// 					id: 2,
// 					name: "งานล้างไต"
// 				}
// 			}
// 		],
// 		page: 1,
// 		page_size: 1,
// 		total_record: 4
// 	}
// };
