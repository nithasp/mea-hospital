import { IOpdAppointment, IOrgPatientBillingCode } from "@shared/models/interfaces/http/IAppointment";
import { INurseStation } from "@shared/models/interfaces/http/INurseStation";
import { IPersonMinified } from "@shared/models/interfaces/http/IPersonDetail";

export const DUMMY_OPD_LIST_HTTP_DATA: IOpdAppointment[] = [
	{
		idUlid: "01h9medq8xdpetbxbrkthhd2de",
		visitNumber: "137",
		visitIdUlid: "01h9medq8xdpetbxbrkthhd2de",
		id: "137",
		visitOrigin: {
			idInt: 655,
			type: "VisitOrigin",
			label: "OPD",
			thaiLabel: "OPD"
		},
		visitType: {
			idInt: 651,
			type: "VisitType",
			label: "Walk-In",
			thaiLabel: "Walk-In"
		},
		patient: {
			idUlid: "01h8k72nym5hy53h4maykndghb",
			id: "108",
			isConcealPatient: false,
			profilePicDocIdUlid: "01h9mdx0t08jpkt0tm45ftprce",
			profilePicPath: "http://localhost:8000/storage/patient/images/8PsbWChcJebor1RKeIsbFda0THsL38tu1AVkyIyf.png",
			personTitle: {
				idInt: 30,
				type: "PersonTitle",
				label: "Mr.",
				thaiLabel: "นาย",
				personTitleSexId: 1
			},
			firstName: "Steave",
			middleName: "Tremblay",
			lastName: "Howe",
			firstName_th: "Steave",
			middleName_th: "Tremblay",
			lastName_th: "Howe",
			dob: "2000-02-15",
			gender: {
				idInt: 17,
				type: "Gender",
				label: "Male",
				thaiLabel: "ชาย"
			},
			citizenId: "4565456545654",
			passport: "58269347112356478908",
			nonThaiId: "89898989898989898989"
		} as IPersonMinified,

		department: {
			idUlid: "01h6gmecfx5yc3evpbxvh2f056",
			id: "12345",
			title: "Example Title",
			title_th: "TH",
			organizationIdUlid: "01h6gmecfx5yc3evpbxvh2f056",
			msoType: {
				idInt: 224,
				type: "MsoType",
				label: "Department",
				thaiLabel: "Department"
			}
		},
		note: "Visit Note",
		startDatetime: "2023-09-06T05:11:14+00:00",
		endDatetime: "2023-09-09T05:11:14+00:00",
		nurseStation: {
			idUlid: "01h6gmh2t64navkgmz854pfgwv",
			id: "2525",
			title: "Nursing Station 1",
			note: "QWERTY",
			status: true,
			msoIdUlid: "01h6gfdgnbr9mmdgsg319g8qsz",
			msoDeptIdUlid: "01h6gfdgnbr9mmdgsg319g8qsz",
			facilityResourceType: {
				idInt: 300,
				type: "FacilityResourceType",
				label: "Nurse Station",
				thaiLabel: "Nurse Station"
			},
			recordVersion: 2
		} as INurseStation,
		doctor: {
			idUlid: "01h6gqzgnj0nvdkjtabgc0f5y8",
			profilePicDocIdUlid: "01h840setfv9r80138g3h9y6rk",
			profilePicPath: "",
			personTitle: {
				idInt: 30,
				type: "PersonTitle",
				label: "Mr.",
				thaiLabel: "นาย",
				personTitleSexId: 1
			},
			firstName: "Kamlesh",
			middleName: "null",
			lastName: "Mali",
			firstName_th: "null",
			middleName_th: "null",
			lastName_th: "null",
			employmentNo: "3"
		} as any,
		severity: {
			idInt: 372,
			type: "Severity",
			label: "Normal",
			thaiLabel: "ปกติ"
		},
		doctorVisitStatus: {
			idInt: 657,
			type: "DoctorVisitStatus",
			label: "Pending",
			thaiLabel: "Pending"
		},
		nurseVisitStatus: {
			idInt: 660,
			type: "NurseVisitStatus",
			label: "In Progress",
			thaiLabel: "In Progress"
		},
		patientJourneyLocation: {
			idInt: 645,
			type: "PatientJourneyLocation",
			label: "Register",
			thaiLabel: "Register"
		},
		paymentMethods: [
			{
				idUlid: "01h6g7rtd5p5v54tym6qm2tj6v",
				orgPaymentMethodIdUlid: "01h6g6nyfhzstr5htzmmydc57c",
				patientIdUlid: "01h6g7rtbq3frcknvwvk0v086a",
				appointmentIdUlid: null,
				parentPpmIdUlid: null,
				paymentMethod: {
					idInt: 378,
					type: "PaymentMethod",
					label: "Self Pay",
					thaiLabel: "เงินสด"
				},
				paymentMethodShortCode: "SP",
				paymentPriority: 1,
				coverageAmount: null,
				description: null,
				documents: [],
				note: null,
				isActive: true,
				isSelectedForVisit: false,
				recordVersion: 1,
				updatedBy: null,
				updatedAt: "2023-07-29T07:10:55.000000Z"
			}
		] as any[],
		visitDocuments: [
			{
				idUlid: "01h9mgbhm3r8hhc9e6rdc163fy",
				title: "Test",
				note: null,
				patientDocumentDetailType: {
					idInt: 357,
					type: "PatientDocumentDetailType",
					label: "Consent Letter",
					thaiLabel: "Consent Letter"
				},
				attachments: [
					{
						idUlid: "01h9mgbb0hq6yejk60dhrypra7",
						fileName: "eEdRizfKYXOXgZUT67gEDdDt0cyuw4pEhbFys4rc.png",
						originalFileName: "Patient Details.png",
						path: "http://localhost:8000/storage/patient/documents/eEdRizfKYXOXgZUT67gEDdDt0cyuw4pEhbFys4rc.png",
						sizeInKb: 222,
						mimeType: "image/png",
						recordVersion: 1
					}
				],
				recordVersion: 1,
				updatedBy: null,
				updatedAt: "2023-09-06T05:45:00.000000Z"
			}
		],
		esiScore: 5,
		isBillPaid: false,
		hasMedicalPackage: false,
		orgPatientBillingCode: {
			idUlid: "01h6g6nyzyd62epn3ceywgz5v6",
			title: "General",
			percentAdd: 0,
			isActive: true,
			recordVersion: 1,
			updatedAt: "2023-07-29T06:51:53+00:00"
		} as IOrgPatientBillingCode,
		recordVersion: 1,
		updatedBy: "kh",
		updatedAt: "2023-09-06T05:11:14+00:00"
	}
] as any[];
