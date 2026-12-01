import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import {
	ICompanyContratReimbursable,
	IGovernmentReimbursable,
	IIncomeTypeResponse,
	IInsuranceReimbursable,
	IInsuranceSelfPayReimbursable,
	IItem,
	IOpdBillingPayment,
	IOutstandingStatus,
	ITotalCompanyContractReimbursable,
	ITotalGovernmentReimbursable,
	ITotalInsuranceSelfPayReimbursable
} from "../interfaces/http/IOpdBillingPayment";
import { BillingStatusEnum } from "@shared/enums/billing-status.enum";
import { OutstandingStatusEnum } from "@shared/enums/outstanding-status.enum";
import { formatLocalDateTime } from "@shared/functions";

export interface IBillingPaymentViewModel {
	billNotes: string;
	totalAmount: number;
	totalDiscount: number;
	totalRound: number;
	totalBillableAmount: number;
	totalBillableOutstandingAmount: number;
	coverageAmount: number;
	totalDepositAmount: number;
	incomeTypeResponses: IIncomeTypeResponseViewModel[];
	totalSelfPayNonReimbursableAmount: number;
	totalInsuranceReimbursable: Array<IInsuranceReimbursableViewModel> | null;
	totalInsuranceSelfPayReimbursable: Array<ITotalInsuranceSelfPayReimbursableViewModel> | null;
	totalCompanyContractReimbursable: Array<ITotalCompanyContractReimbursableViewModel> | null;
	totalGovernmentReimbursable: Array<ITotalGovernmentReimbursableViewModel> | null;
	planColumns: Map<string, IPlanColumnViewModel>;
	planColumnList: Array<IPlanColumnViewModel>;
	depositAmount: number;
	outstanding_status: OutstandingStatusViewModel | null;
	billPatientActualRemainingTotal: number;
	billPatientRemainingTotal: number;
	billPatientPayTotal: number;
	isAllItemPaid: boolean;
	isCompleted: boolean;
	billPaymentId: number;
	visitId: number;
	visitSummaryFromDate: string;
	visitSummaryRefNumber: string;
	visitSummaryToDate: string;
	totalAmountWithoutOutstanding: number;
	totalVisitAmount: number;
	isSelfPayPlanExist: boolean;
}

export interface IIncomeTypeResponseViewModel {
	incomeTypeId: number;
	incomeTypeName: string;
	totalAmount: number;
	discount: number;
	round: number;
	billableAmount: number;
	selfPayNonReimbursableAmount: number;
	insuranceReimbursable: Map<string, IInsuranceReimbursableViewModel>;
	insuranceSelfPayReimbursable: Map<string, IInsuranceSelfPayReimbursableViewModel>;
	companyContractReimbursable: Map<string, ICompanyContractReimbursableViewModel>;
	governmentReimbursable: Map<string, IGovernmentReimbursableViewModel>;
	items: IBillingItemViewModel[];
	depositAmount: number;
}

interface IInsuranceReimbursableViewModel {
	insurancePlanId: number;
	insurancePlanName: string;
	reimbursableAmount: number;
	coverageAmount: number;
}

interface IInsuranceSelfPayReimbursableViewModel {
	insurancePlanId: number;
	insurancePlanName: string;
	selfPayReimbursableAmount: number;
	coverageAmount: number;
}

interface ITotalInsuranceSelfPayReimbursableViewModel {
	insurancePlanId: number;
	insurancePlanName: string;
	selfPayReimbursableAmount: number;
}

interface ICompanyContractReimbursableViewModel {
	companyContractPlanId: number;
	companyContractPlanName: string;
	reimbursableAmount: number;
	coverageAmount: number;
	isRegisterDebtor: boolean;
}

export interface IGovernmentReimbursableViewModel {
	governmentPlanId: number;
	governmentPlanName: string;
	reimbursableAmount: number;
	isRegisterDebtor: boolean;
	coverageAmount: number | null;
}

interface ITotalCompanyContractReimbursableViewModel {
	companyContractPlanId: number;
	companyContractPlanName: string;
	reimbursableAmount: number;
	isRegisterDebtor: boolean;
}

export interface ITotalGovernmentReimbursableViewModel {
	governmentPlanId: number;
	governmentPlanName: string;
	reimbursableAmount: number;
	isRegisterDebtor: boolean;
	coverageAmount: number | null;
}

export interface IBillingItemViewModel {
	itemId: number;
	itemName: string;
	qty: number;
	price: number;
	total: number;
	discount: number;
	round: number;
	billableAmount: number;
	selfPay: boolean;
	reimbursableAmount: number;
	orderItemStatus: string;
	billingStatus: string;
}

export interface IPlanColumnViewModel {
	type:
		| PaymentTypeEnum.INSURANCE_SHORT_CODE
		| PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT_SHORT_CODE
		| PaymentTypeEnum.GOVERNMENT_MANAGEMENT_SHORT_CODE
		| PaymentTypeEnum.SELF_PAY_SHORT_CODE;
	planName: string;
	reimbursable: boolean;
	selfPay: boolean;
	total: number;
	coverageAmount: number;
	isRegisterDebtor: boolean;
	key?: string;
}

export interface IOutstandingStatusViewModel {
	bill_id: number;
	amount: number;
	date: string;
	reason: string;
	created_by: string;
	parent_visit_uuid: string;
	current_visit_uuid: string;
	current_visit_id: string;
	total_billable_amount: number;
	is_current_bill_outstanding: boolean;
	status: OutstandingStatusEnum;
}

export class BillingPaymentViewModel implements IBillingPaymentViewModel {
	billNotes: string;
	totalAmount: number;
	totalDiscount: number;
	totalRound: number;
	totalBillableAmount: number;
	totalBillableOutstandingAmount: number;
	coverageAmount: number;
	totalDepositAmount: number;
	incomeTypeResponses: IIncomeTypeResponseViewModel[];
	totalSelfPayNonReimbursableAmount: number;
	totalInsuranceReimbursable: Array<InsuranceReimbursableViewModel> | null;
	totalInsuranceSelfPayReimbursable: Array<InsuranceSelfPayReimbursableViewModel> | null;
	totalCompanyContractReimbursable: Array<ITotalCompanyContractReimbursableViewModel> | null;
	totalGovernmentReimbursable: Array<ITotalGovernmentReimbursableViewModel> | null;
	planColumns: Map<string, IPlanColumnViewModel>;
	planColumnList: IPlanColumnViewModel[];
	depositAmount: number;
	outstanding_status: IOutstandingStatus;
	billPatientActualRemainingTotal: number;
	billPatientRemainingTotal: number;
	billPatientPayTotal: number;
	isAllItemPaid: boolean;
	isCompleted: boolean;
	billPaymentId: number;
	visitId: number;
	visitSummaryFromDate: string;
	visitSummaryRefNumber: string;
	visitSummaryToDate: string;
	totalAmountWithoutOutstanding: number;
	totalVisitAmount: number;
	isSelfPayPlanExist: boolean;

	static mapFromHttpModel(data: IOpdBillingPayment, visitId: number) {
		const viewData: IBillingPaymentViewModel = new BillingPaymentViewModel();

		viewData.totalAmount = data.total_amount + (data.outstanding_status?.amount ?? 0);
		viewData.totalDiscount = data.total_discount;
		viewData.totalRound = data.total_round;
		viewData.totalBillableAmount = data.total_billable_amount;
		viewData.totalBillableOutstandingAmount = data.total_billable_outstanding_amount ?? 0;
		viewData.coverageAmount = data.coverage_amount;
		viewData.incomeTypeResponses = data.income_type_responses?.map(
			(item: any) => new IncomeTypeResponseViewModel(item)
		);
		viewData.totalSelfPayNonReimbursableAmount = data.total_self_pay_non_reimbursable_amount;
		viewData.totalInsuranceReimbursable = data.total_insurance_reimbursable?.map(
			element => new InsuranceReimbursableViewModel(element)
		);
		viewData.totalInsuranceSelfPayReimbursable = data.total_insurance_self_pay_reimbursable?.map(
			element => new TotalInsuranceSelfPayReimbursableViewModel(element)
		);
		viewData.totalCompanyContractReimbursable = data.total_company_contract_reimbursable?.map(
			element => new TotalCompanyContractReimbursableViewModel(element)
		);
		viewData.totalGovernmentReimbursable = data.total_government_reimbursable?.map(
			element => new TotalGovernmentReimbursableViewModel(element)
		);
		viewData.planColumns = PlanColumnViewModel.mapFromHttpModel(data.income_type_responses);
		const plans = [...viewData.planColumns.values()].sort(
			(a, b) => (a.selfPay ? (a.reimbursable ? 1 : 2) : 0) - (b.selfPay ? (b.reimbursable ? 1 : 2) : 0)
		);
		viewData.isSelfPayPlanExist = [...viewData.planColumns.values()].some(element => element.selfPay);
		viewData.planColumnList = plans;
		viewData.depositAmount = data.deposit_amount;
		viewData.totalDepositAmount = data.deposit_amount;
		viewData.outstanding_status = data.outstanding_status
			? new OutstandingStatusViewModel(data.outstanding_status)
			: null;
		viewData.isAllItemPaid = false;
		if (
			viewData.incomeTypeResponses.length &&
			viewData.incomeTypeResponses
				.flatMap(element => element.items)
				.every(element => element.billingStatus === BillingStatusEnum.BILL_PAID)
		) {
			viewData.isAllItemPaid = true;
		}

		if (
			(!viewData.isAllItemPaid && viewData.outstanding_status?.status === OutstandingStatusEnum.MERGEBILL) ||
			viewData.outstanding_status?.status === OutstandingStatusEnum.MERGEBILL_WITH_OUTSTANDING ||
			viewData.outstanding_status?.status === OutstandingStatusEnum.MERGE_WITHOUT_OUTSTANDING_BILL
		) {
			viewData.isAllItemPaid = true;
		}

		viewData.billPatientActualRemainingTotal = data.bill_patient_remaining_total - data.deposit_amount;
		viewData.billPatientRemainingTotal = data.bill_patient_remaining_total;
		viewData.billPatientPayTotal = data.bill_patient_pay_total;
		viewData.isCompleted =
			viewData.isAllItemPaid || data.outstanding_status?.current_visit_id === visitId.toString() ? true : false;
		viewData.billPaymentId = data.bill_payment_id;
		viewData.billNotes = data.bill_notes;
		viewData.visitId = data.visit_id;
		viewData.visitSummaryFromDate = data.visit_summary_from_date
			? formatLocalDateTime(data.visit_summary_from_date, "DD-MM-YYYY")
			: "";
		viewData.visitSummaryRefNumber = data.visit_summary_ref_number;
		viewData.visitSummaryToDate = data.visit_summary_to_date
			? formatLocalDateTime(data.visit_summary_to_date, "DD-MM-YYYY")
			: "";
		viewData.totalAmountWithoutOutstanding = data.total_amount;
		viewData.totalVisitAmount = data.total_visit_amount;

		return viewData;
	}
}

class IncomeTypeResponseViewModel implements IIncomeTypeResponseViewModel {
	incomeTypeId: number;
	incomeTypeName: string;
	totalAmount: number;
	discount: number;
	round: number;
	billableAmount: number;
	selfPayNonReimbursableAmount: number;
	insuranceReimbursable: Map<string, IInsuranceReimbursableViewModel>;
	insuranceSelfPayReimbursable: Map<string, IInsuranceSelfPayReimbursableViewModel>;
	companyContractReimbursable: Map<string, ICompanyContractReimbursableViewModel>;
	governmentReimbursable: Map<string, IGovernmentReimbursableViewModel>;
	items: IBillingItemViewModel[];
	depositAmount: number;

	constructor(data: IIncomeTypeResponse) {
		this.incomeTypeId = data.income_type_id;
		this.incomeTypeName = data.income_type_name;
		this.totalAmount = data.total_amount;
		this.discount = data.discount;
		this.round = data.round;
		this.billableAmount = data.billable_amount;
		this.selfPayNonReimbursableAmount = data.self_pay_non_reimbursable_amount;
		const insuranceReimbursableMap = new Map<string, IInsuranceReimbursableViewModel>();
		const insuranceSelfPayReimbursableMap = new Map<string, IInsuranceSelfPayReimbursableViewModel>();
		const companyContractReimbursableMap = new Map<string, ICompanyContractReimbursableViewModel>();
		const governmentReimbursableMap = new Map<string, IGovernmentReimbursableViewModel>();

		for (const item of data.insurance_reimbursable ?? []) {
			const previousValue = insuranceReimbursableMap.get(item.insurance_plan_name);
			item.reimbursable_amount += previousValue?.reimbursableAmount ?? 0;
			insuranceReimbursableMap.set(item.insurance_plan_name, new InsuranceReimbursableViewModel(item));
		}
		for (const item of data.insurance_self_pay_reimbursable ?? []) {
			const previousValue = insuranceSelfPayReimbursableMap.get(item.insurance_plan_name);
			item.self_pay_reimbursable_amount += previousValue?.selfPayReimbursableAmount ?? 0;
			insuranceSelfPayReimbursableMap.set(item.insurance_plan_name, new InsuranceSelfPayReimbursableViewModel(item));
		}
		for (const item of data.company_contract_reimbursable ?? []) {
			const previousValue = companyContractReimbursableMap.get(item.company_contract_plan_name);
			item.reimbursable_amount += previousValue?.reimbursableAmount ?? 0;
			companyContractReimbursableMap.set(
				item.company_contract_plan_name,
				new CompanyContractReimbursableViewModel(item)
			);
		}
		for (const item of data.government_reimbursable ?? []) {
			const previousValue = governmentReimbursableMap.get(item.government_plan_name);
			item.reimbursable_amount += previousValue?.reimbursableAmount ?? 0;
			governmentReimbursableMap.set(item.government_plan_name, new GovernmentReimbursableViewModel(item));
		}
		this.insuranceReimbursable = insuranceReimbursableMap;
		this.insuranceSelfPayReimbursable = insuranceSelfPayReimbursableMap;
		this.companyContractReimbursable = companyContractReimbursableMap;
		this.items = data.items?.map((item: any) => new BillingItemViewModel(item));
		this.depositAmount = data.deposit_amount;
	}
}

class InsuranceReimbursableViewModel implements IInsuranceReimbursableViewModel {
	insurancePlanId: number;
	insurancePlanName: string;
	reimbursableAmount: number;
	coverageAmount: number;

	constructor(data: IInsuranceReimbursable) {
		this.insurancePlanId = data.insurance_plan_id;
		this.insurancePlanName = data.insurance_plan_name;
		this.reimbursableAmount = data.reimbursable_amount;
		this.coverageAmount = data.coverage_amount;
	}
}

class InsuranceSelfPayReimbursableViewModel implements IInsuranceSelfPayReimbursableViewModel {
	insurancePlanId: number;
	insurancePlanName: string;
	selfPayReimbursableAmount: number;
	coverageAmount: number;

	constructor(data: IInsuranceSelfPayReimbursable) {
		this.insurancePlanId = data.insurance_plan_id;
		this.insurancePlanName = data.insurance_plan_name;
		this.selfPayReimbursableAmount = data.self_pay_reimbursable_amount;
		this.coverageAmount = data.coverage_amount;
	}
}

class TotalInsuranceSelfPayReimbursableViewModel implements ITotalInsuranceSelfPayReimbursableViewModel {
	insurancePlanId: number;
	insurancePlanName: string;
	selfPayReimbursableAmount: number;

	constructor(data: ITotalInsuranceSelfPayReimbursable) {
		this.insurancePlanId = data.insurance_plan_id;
		this.insurancePlanName = data.insurance_plan_name;
		this.selfPayReimbursableAmount = data.self_pay_reimbursable_amount;
	}
}

class CompanyContractReimbursableViewModel implements ICompanyContractReimbursableViewModel {
	companyContractPlanId: number;
	companyContractPlanName: string;
	reimbursableAmount: number;
	coverageAmount: number;
	isRegisterDebtor: boolean;

	constructor(data: ICompanyContratReimbursable) {
		this.companyContractPlanId = data.company_contract_plan_id;
		this.companyContractPlanName = data.company_contract_plan_name;
		this.reimbursableAmount = data.reimbursable_amount;
		this.coverageAmount = data.coverage_amount;
		this.isRegisterDebtor = data.is_register_debtor;
	}
}

class TotalCompanyContractReimbursableViewModel implements ITotalCompanyContractReimbursableViewModel {
	companyContractPlanId: number;
	companyContractPlanName: string;
	reimbursableAmount: number;
	isRegisterDebtor: boolean;

	constructor(data: ITotalCompanyContractReimbursable) {
		this.companyContractPlanId = data.company_contract_plan_id;
		this.companyContractPlanName = data.company_contract_plan_name;
		this.reimbursableAmount = data.reimbursable_amount;
		this.isRegisterDebtor = data.is_register_debtor;
	}
}

class GovernmentReimbursableViewModel implements IGovernmentReimbursableViewModel {
	governmentPlanId: number;
	governmentPlanName: string;
	reimbursableAmount: number;
	isRegisterDebtor: boolean;
	coverageAmount: number | null;

	constructor(data: IGovernmentReimbursable) {
		this.governmentPlanId = data.government_plan_id;
		this.governmentPlanName = data.government_plan_name;
		this.reimbursableAmount = data.reimbursable_amount;
		this.isRegisterDebtor = data.is_register_debtor;
	}
}

class TotalGovernmentReimbursableViewModel implements ITotalGovernmentReimbursableViewModel {
	governmentPlanId: number;
	governmentPlanName: string;
	reimbursableAmount: number;
	isRegisterDebtor: boolean;
	coverageAmount: number | null;

	constructor(data: ITotalGovernmentReimbursable) {
		this.governmentPlanId = data.government_plan_id;
		this.governmentPlanName = data.government_plan_name;
		this.reimbursableAmount = data.reimbursable_amount;
		this.isRegisterDebtor = data.is_register_debtor;
	}
}

class BillingItemViewModel implements IBillingItemViewModel {
	itemId: number;
	itemName: string;
	qty: number;
	price: number;
	total: number;
	discount: number;
	round: number;
	billableAmount: number;
	selfPay: boolean;
	reimbursableAmount: number;
	orderItemStatus: string;
	billingStatus: string;

	constructor(data: IItem) {
		this.itemId = data.item_id;
		this.itemName = data.item_name;
		this.qty = data.qty ?? 1;
		this.price = data.price;
		this.total = data.total;
		this.discount = data.discount;
		this.round = data.round;
		this.billableAmount = data.billable_amount;
		this.selfPay = data.self_pay;
		this.reimbursableAmount = data.reimbursable_amount;
		this.orderItemStatus = data.order_item_status;
		this.billingStatus = data.billing_status;
	}
}

export class PlanColumnViewModel implements IPlanColumnViewModel {
	type:
		| PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT_SHORT_CODE
		| PaymentTypeEnum.INSURANCE_SHORT_CODE
		| PaymentTypeEnum.GOVERNMENT_MANAGEMENT_SHORT_CODE
		| PaymentTypeEnum.SELF_PAY_SHORT_CODE;
	planName: string;
	reimbursable: boolean;
	selfPay: boolean;
	total: number;
	coverageAmount: number;
	isRegisterDebtor: boolean;
	key: string;

	static mapFromHttpModel(data: Array<IIncomeTypeResponse>) {
		const planMapped: Map<string, IPlanColumnViewModel> = new Map();

		for (const incomeTypeResponse of data ?? []) {
			for (const item of incomeTypeResponse.insurance_reimbursable ?? []) {
				const currentValue = planMapped.get(item?.insurance_plan_name);

				planMapped.set(item?.insurance_plan_name, {
					type: PaymentTypeEnum.INSURANCE_SHORT_CODE,
					planName: item?.insurance_plan_name,
					reimbursable: true,
					selfPay: false,
					total: (currentValue?.total ?? 0) + (item?.reimbursable_amount ?? 0),
					isRegisterDebtor: item.is_register_debtor,
					coverageAmount: item.coverage_amount,
					key: "insuranceReimbursable"
				});
			}

			for (const item of incomeTypeResponse.insurance_self_pay_reimbursable ?? []) {
				const currentValue = planMapped.get(item?.insurance_plan_name);

				planMapped.set(item?.insurance_plan_name, {
					type: PaymentTypeEnum.INSURANCE_SHORT_CODE,
					planName: item?.insurance_plan_name,
					reimbursable: true,
					selfPay: true,
					total: (currentValue?.total ?? 0) + (item?.self_pay_reimbursable_amount ?? 0),
					isRegisterDebtor: false,
					coverageAmount: item.coverage_amount,
					key: "insuranceSelfPayReimbursable"
				});
			}

			for (const item of incomeTypeResponse.company_contract_reimbursable ?? []) {
				const currentValue = planMapped.get(item?.company_contract_plan_name);

				planMapped.set(item?.company_contract_plan_name, {
					type: PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT_SHORT_CODE,
					planName: item?.company_contract_plan_name,
					reimbursable: true,
					selfPay: false,
					total: (currentValue?.total ?? 0) + (item?.reimbursable_amount ?? 0),
					isRegisterDebtor: item.is_register_debtor,
					coverageAmount: item.coverage_amount,
					key: "companyContractReimbursable"
				});
			}

			for (const item of incomeTypeResponse.government_reimbursable ?? []) {
				const currentValue = planMapped.get(item?.government_plan_name);

				planMapped.set(item?.government_plan_name, {
					type: PaymentTypeEnum.GOVERNMENT_MANAGEMENT_SHORT_CODE,
					planName: item?.government_plan_name,
					reimbursable: true,
					selfPay: false,
					total: (currentValue?.total ?? 0) + (item?.reimbursable_amount ?? 0),
					isRegisterDebtor: item.is_register_debtor,
					coverageAmount: item.coverage_amount ?? 0,
					key: "governmentReimbursable"
				});
			}

			if (incomeTypeResponse.self_pay_non_reimbursable_amount) {
				const currentValue = planMapped.get("Self pay");

				planMapped.set("Self pay", {
					type: PaymentTypeEnum.SELF_PAY_SHORT_CODE,
					planName: "Self pay",
					reimbursable: false,
					selfPay: true,
					total: (currentValue?.total ?? 0) + (incomeTypeResponse.self_pay_non_reimbursable_amount ?? 0),
					isRegisterDebtor: false,
					coverageAmount: 0,
					key: "selfPayNonReimbursableAmount"
				});
			}
		}

		return planMapped;
	}
}

export class OutstandingStatusViewModel implements IOutstandingStatusViewModel {
	bill_id: number;
	amount: number;
	date: string;
	reason: string;
	created_by: string;
	parent_visit_uuid: string;
	current_visit_uuid: string;
	current_visit_id: string;
	total_billable_amount: number;
	is_current_bill_outstanding: boolean;
	status: OutstandingStatusEnum;

	constructor(data: IOutstandingStatus) {
		this.bill_id = data.bill_id;
		this.amount = data.amount;
		this.date = data.date ? formatLocalDateTime(data.date, "DD-MM-YYYY, hh:mm a") : "";
		this.reason = data.reason;
		this.created_by = data.created_by;
		this.parent_visit_uuid = data.parent_visit_uuid;
		this.current_visit_uuid = data.current_visit_uuid;
		this.current_visit_id = data.current_visit_id;
		this.total_billable_amount = data.total_billable_amount;
		this.is_current_bill_outstanding = data.is_current_bill_outstanding;
		this.status = data.status;
	}
}
