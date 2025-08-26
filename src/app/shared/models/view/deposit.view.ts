import { Ideposit, IdepositContent } from '../interfaces/http/Ideposit';

export class DepositViewModel {
  totalCredit: number;
  textCredit: string;
  content: IdepositContent[];
  statusId: any;
  total_elements: number;

  static mapFromHttpModel(httpData: Ideposit): DepositViewModel {
    const viewData = new DepositViewModel();
    viewData.totalCredit = httpData.total_credit;
    viewData.textCredit = httpData.text_credit;
    viewData.content = httpData.content;
    viewData.total_elements=httpData.total_elements;
    return viewData;
  }
}
