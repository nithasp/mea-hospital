import { IChipSet } from "@ui/chips/chips.interfaces";
import {
	ConcurrencyRequestV2CamelCaseViewModel,
	IConcurrencyRequestV2CamelCaseViewModel
} from "./concurrency-request-v-2-camel-case.view";
import { IIpdBillingPatient } from "../interfaces/http/IIpdBillingPatient";
import { formatLocalDateTime } from "@shared/functions";
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";

export class IpdBillingPatientViewModel implements IConcurrencyRequestV2CamelCaseViewModel {
	id: number;
	isActive: number | null;
	reason: string[] | null | undefined;
	status: string | null | undefined;
	createdAt: string | null;
	createdBy: string | null;
	createdByName: string | null;
	updatedAt: string | null;
	updatedBy: string | null;
	updatedByName: string | null;
	deletedAt: string | null;
	deletedBy: string | null;
	deletedByName: string | null;

	stationName: string;
	amount: number;
	visitidUlid: string;
	deptidUlid: string;
	stationidUlid: string;
	startDate: string;
	patientidUlid: string;
	patientId: string;
	patientName: string;
	patientNameLocal: string;
	visitNo: string;
	admissionNo: number;
	billingCode: string;
	profilePicPath: string;
	citizenId: string;
	passport: string;
	nonThaiId: string;
	department: string;
	doctorName: string;
	planName: IChipSet[];
	payerType: IChipSet[];
	admitDate: string | null;
	dischargeDateTime: string | null;
	visitDateTime: string | null;
	an: number;
	admitRequestId: number;
	wardId: number;
	wardName: string;
	roomId: number;
	roomNo: string;
	bedId: number;
	bedNo: string;
	admissionRef: string;
	hospitalName: string;

	static mapFromHttpModel(httpData: IIpdBillingPatient): IpdBillingPatientViewModel {
		const viewData = new IpdBillingPatientViewModel();
		const concurrencyRequestV2Data = ConcurrencyRequestV2CamelCaseViewModel.mapFromHttpModel(httpData as any);

		viewData.stationName = httpData.patient_visit?.station_name;
		viewData.amount = httpData.patient_visit?.amount;
		viewData.patientNameLocal =
			httpData.patient_visit?.patient_details?.person_detail?.translation_detail?.person_full_name;
		viewData.patientName = httpData.patient_visit?.patient_details?.person_detail?.person_full_name.length
			? httpData.patient_visit?.patient_details?.person_detail?.person_full_name
			: viewData.patientNameLocal;
		viewData.patientId = httpData?.patient_visit?.patient_details?.id;
		viewData.patientidUlid = httpData?.patient_visit?.patientid_ulid;
		viewData.startDate = httpData?.patient_visit?.start_datetime;
		viewData.stationidUlid = httpData?.patient_visit?.treatingnursestationid_ulid;
		viewData.deptidUlid = httpData?.patient_visit?.deptid_ulid;
		viewData.visitidUlid = httpData.patient_visit?.id_ulid;
		viewData.visitNo = httpData?.patient_visit?.id;
		viewData.admissionNo = httpData.admission_no;

		const patientpaymentmethods = (httpData?.patient_visit?.tbl_patientpaymentmethods ?? []).sort((a, b) => (a?.payment_priority ?? 0) - (b?.payment_priority ?? 0));

		viewData.planName = patientpaymentmethods
			.filter(_plan => _plan.is_selected_for_visit)
			.reduce((acc, type: any) => {
				const insuranceInfo =
					type.payment_method?.med_label === PaymentTypeEnum.INSURANCE ? type.insurance : null;
				const companyContractInfo =
					type.payment_method?.med_label === PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT
						? type.company_contract
						: null;
				const governmentContractInfo =
					type.payment_method?.med_label === PaymentTypeEnum.GOVERNMENT_MANAGEMENT ? type.government : null;
				const selfPay = type.payment_method?.med_label === PaymentTypeEnum.SELF_PAY;

				const id = selfPay
					? (type.id_ulid as string)
					: insuranceInfo?.mas_plan?.id ?? companyContractInfo?.mas_plan?.id ?? governmentContractInfo?.mas_plan?.id ?? "";
				const value = selfPay
					? PaymentTypeEnum.SELF_PAY_SHORT_CODE
					: insuranceInfo?.mas_plan?.plan_name ??
						companyContractInfo?.mas_plan?.plan_name ??
						governmentContractInfo?.mas_plan?.plan_name ??
						undefined;

				if (!value) {
					return acc;
				}

				const isExisting = acc.some(
					(obj: any) => obj.value === value && type.paymentTypeValue !== PaymentTypeEnum.INSURANCE
				);

				return isExisting ? acc : [...acc, { id, value }];
			}, [] as IChipSet[]);
		viewData.billingCode = httpData.patient_visit?.mas_patient_billing_code;
		viewData.profilePicPath =
			httpData?.patient_visit?.patient_details?.person_detail?.profilepicdocid_ulid?.path ?? null;
		viewData.citizenId = httpData.patient_visit?.citizen_id;
		viewData.passport = httpData.patient_visit?.passport;
		viewData.nonThaiId = httpData.patient_visit?.non_thai_id;
		viewData.department = httpData.patient_visit?.department_name;
		viewData.doctorName = httpData.patient_visit?.doctor_name;
		viewData.payerType = patientpaymentmethods.map(item => {
			return { id: item?.payment_method?.id_int, value: item?.payment_method?.med_label };
		});
		viewData.admitDate = httpData.admit_date ? formatLocalDateTime(httpData.admit_date, "DD-MM-YYYY, HH:mm") : null;
		viewData.dischargeDateTime = httpData.discharge_date
			? formatLocalDateTime(httpData.discharge_date, "DD-MM-YYYY, HH:mm")
			: null;
		viewData.visitDateTime = httpData.patient_visit?.start_datetime
			? formatLocalDateTime(httpData.patient_visit?.start_datetime, "DD-MM-YYYY, HH:mm")
			: null;
		viewData.an = httpData.patient_visit?.admission_no;
		viewData.admitRequestId = httpData.admission_id!;
		viewData.wardId = httpData.ward_id;
		viewData.wardName = httpData.ward_name;
		viewData.roomId = httpData.room_id;
		viewData.roomNo = httpData.room_no;
		viewData.bedId = httpData.bed_id;
		viewData.bedNo = httpData.bed_no;
		viewData.admissionRef = httpData.admission_ref;
		viewData.hospitalName = httpData?.patient_visit?.medical_service_organization?.title;

		return { ...viewData, ...concurrencyRequestV2Data };
	}
}
