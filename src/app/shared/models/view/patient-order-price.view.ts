import { IPatientOrderItemPricing } from "../interfaces/http/IPatientOrderPrice";

export class PatientOrderPricingViewModel {
  item_opd_price: number;
  item_ipd_price: number;
  ipd_reimbursement_price: number;
  opd_reimbursement_price : number;
  self_pay: boolean;


  static mapFromHttpData(data : IPatientOrderItemPricing){
    const viewData = new PatientOrderPricingViewModel();
    viewData.item_ipd_price = data.item_ipd_price;
    viewData.item_opd_price = data.item_opd_price;
    viewData.ipd_reimbursement_price = data.ipd_reimbursement_price;
    viewData.opd_reimbursement_price = data.opd_reimbursement_price;
    viewData.self_pay = data.self_pay;

    return viewData;
  }

}