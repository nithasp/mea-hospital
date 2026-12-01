import { IChipSet } from "@ui/chips/chips.interfaces";
import { ConcurrencyRequestV2 } from "../computed-classes/concurrencyV2";
import { IJavaVisit } from "../interfaces/http/IJavaVisit";
import { IOutstandingStatus } from "../interfaces/http/IOpdBillingPayment";
import { formatLocalDateTime } from "@shared/functions";
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";

export class OPDBillingPatientViewModel extends ConcurrencyRequestV2 {
	station_name: string;
	amount: number;
	visitid_ulid: string;
	deptid_ulid: string;
	stationid_ulid: string;
	start_date: string;
	patientid_ulid: string;
	patient_id: string;
	patient_name: string;
	patient_name_local: string;
	visit_no: string;
	admission_no: number;
	billing_code: string;
	profile_pic_path: string;
	citizen_id: string;
	passport: string;
	non_thai_id: string;
	department: string;
	doctor_name: string;
	plan_name: IChipSet[];
	payer_type: IChipSet[];
	outstanding_status: IOutstandingStatus;
	hospital_name: string;
	self_pay: boolean;

	static mapFromHttpModel(httpData: IJavaVisit): OPDBillingPatientViewModel {
		const viewData = new OPDBillingPatientViewModel();
		viewData.station_name = httpData.station_name;
		viewData.amount = httpData.amount;
		viewData.patient_name_local = httpData?.patient_details?.person_detail?.translation_detail?.person_full_name;
		viewData.patient_name = httpData?.patient_details?.person_detail?.person_full_name.length
			? httpData?.patient_details?.person_detail?.person_full_name
			: viewData.patient_name_local;
		viewData.patient_id = httpData?.patient_details?.id;
		viewData.patientid_ulid = httpData?.patient_details?.id_ulid;
		viewData.start_date = formatLocalDateTime(httpData.start_datetime, "DD-MM-YYYY, HH:mm");
		viewData.stationid_ulid = httpData?.treatingnursestationid_ulid;
		viewData.deptid_ulid = httpData?.deptid_ulid;
		viewData.visitid_ulid = httpData.id_ulid;
		viewData.visit_no = httpData?.id;
		viewData.admission_no = httpData.admission_no;

		const patientpaymentmethods = (httpData?.tbl_patientpaymentmethods ?? []).sort((a, b) => (a?.payment_priority ?? 0) - (b?.payment_priority ?? 0));

		viewData.plan_name = patientpaymentmethods
			.filter(_plan => _plan.is_selected_for_visit)
			.reduce((acc, type: any) => {
				const insuranceInfo = type.payment_method?.med_label === PaymentTypeEnum.INSURANCE ? type.insurance : null;
				const companyContractInfo =
					type.payment_method?.med_label === PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT ? type.company_contract : null;
				const governmentContractInfo =
					type.payment_method?.med_label === PaymentTypeEnum.GOVERNMENT_MANAGEMENT ? type.government : null;
				const selfPay = type.payment_method?.med_label === PaymentTypeEnum.SELF_PAY;

				const id = selfPay
					? (type.id_ulid as string)
					: insuranceInfo?.mas_plan?.id ??
					  companyContractInfo?.mas_plan?.id ??
					  governmentContractInfo?.mas_plan?.id ??
					  "";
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

		viewData.billing_code = httpData.mas_patient_billing_code;
		viewData.profile_pic_path = httpData?.patient_details?.person_detail?.profilepicdocid_ulid?.path ?? null;
		viewData.citizen_id = httpData.citizen_id;
		viewData.passport = httpData.passport;
		viewData.non_thai_id = httpData.non_thai_id;
		viewData.department = httpData.department_name;
		viewData.doctor_name = httpData.doctor_name;
		viewData.payer_type = patientpaymentmethods.map(item => {
			return { id: item?.payment_method?.id_int, value: item?.payment_method?.med_label };
		});
		viewData.outstanding_status = httpData.outstanding_status!;
		viewData.hospital_name = httpData?.medical_service_organization?.title;
		viewData.self_pay = httpData?.self_pay;
		return viewData;
	}
}
