import { PatientOrderAlertsEnum } from "@shared/enums/patient-order-alerts.enum";
import { IAcrossVisitsOrderAlert, IChildOrderAlert, IDrugAllergyAlert, IDrugInteractionAlert, IPatientOrderAlert, IPatientOrderCheckHistory, ISexNotifyValue } from "@shared/models/interfaces/http/IPatientOrderCheckHistory";
import { IFlag } from "@ui/shared-resources/interfaces/IFlag";
import { getCurrentDateTime } from "@shared/functions";
import { TranslocoService } from "@jsverse/transloco";
import { Injectable } from "@angular/core";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ICorpPharmacyItem } from "@shared/models/interfaces/http/ICorpPharmacyItem";

@Injectable({ providedIn: "root" })
export class PatietnOrderUtilityService {

	constructor(
		private _translocoService: TranslocoService,
	) { }

	formatPatientOrderMedicationAlert(alerts: IPatientOrderAlert, currentItem: ICorpPharmacyItem) {
		const notifyItems = alerts?.alert_list.filter(row => row.notify);
    if(notifyItems?.length > 0){

		notifyItems.forEach((item, itemIndex) => {
			const alertContent: IFlag = {
				id: itemIndex,
				status: item.notify_type === 1 ? StatusEnum.yellow : StatusEnum.error,
				isClosable: true
			};

			//NOTE - for reason required items
			let titleString: string = "";
			let message: string = item.notify_message;
			let icon: string = "doctor";

			switch (item.alert_type) {
				case PatientOrderAlertsEnum.SEX: {
					const dynamicKeys: ISexNotifyValue = item.notify_values as ISexNotifyValue;
					alertContent.title$ = this._translocoService.selectTranslate(
						"medication_sex_alter_condition",
						dynamicKeys,
						"opd"
					);
					titleString = this._translocoService.translate("sex_gender", dynamicKeys, "opd");
					message = this._translocoService.translate(
						"medication_sex_alter_condition_no_title",
						dynamicKeys,
						"opd"
					);
					icon = "man";
					break;
				}

				case PatientOrderAlertsEnum.CHILD: {
					const dynamicKeys: IChildOrderAlert = item.notify_values as IChildOrderAlert;
					dynamicKeys["child_min_age_unit"] = currentItem?.child_min_age_unit_obj?.name;
					dynamicKeys["child_max_age_unit"] = currentItem?.child_max_age_unit_obj?.name;
					currentItem.child_max_age_unit_obj?.name;
					alertContent.title$ = this._translocoService.selectTranslate(
						"medication_child_alert_condition",
						dynamicKeys,
						"opd"
					);

					titleString = this._translocoService.translate("child", {}, "opd");
					message = this._translocoService.translate(
						"medication_child_alert_condition_no_title",
						dynamicKeys,
						"opd"
					);
					icon = "patient";
					break;
				}

				case PatientOrderAlertsEnum.PREGNANCY_AND_LACTATION: {
					alertContent.title = item.notify_message;
					titleString = this._translocoService.translate("pregnancy_lactation", {}, "opd");
					icon = "human-pregnant";
					break;
				}

				case PatientOrderAlertsEnum.DUPLICATE_ORDER: {
					const dynamicKeys: IAcrossVisitsOrderAlert = item.notify_values as IAcrossVisitsOrderAlert;
					alertContent.title$ = this._translocoService.selectTranslate(
						"duplicate_order_same_visit",
						{
							item: dynamicKeys.item_name
						},
						"opd"
					);

					titleString = this._translocoService.translate("duplicate_order_tt", {}, "opd");
					message = this._translocoService.translate(
						"duplicate_order_same_visit",
						{
							item: dynamicKeys.item_name
						},
						"opd"
					);
					icon = "doctor";
					break;
				}

				case PatientOrderAlertsEnum.DRUG_FAMILY: {
					alertContent.title$ = this._translocoService.selectTranslate(
						"drug_family",
						{ item: item.notify_message },
						"opd"
					);
					titleString = this._translocoService.translate("drug_family", {}, "opd");
					message = this._translocoService.translate("drug_family", { item: item.notify_message }, "opd");
					break;
				}
        
				case PatientOrderAlertsEnum.DRUG_FAMILY_ACROSS_VISIT: {
					const dynamicKeys: IAcrossVisitsOrderAlert = item.notify_values as IAcrossVisitsOrderAlert;
					alertContent.title$ = this._translocoService.selectTranslate(
						"medication_across_order_same_drug_family",
						{
							...dynamicKeys,
							new_drug_item: currentItem.item_name
						},
						"opd"
					);
					titleString = this._translocoService.translate("drug_family_across_visit", {}, "opd");
					message = this._translocoService.translate(
						"medication_across_order_same_drug_family",
						{
							...dynamicKeys,
							new_drug_item: currentItem.item_name
						},
						"opd"
					);
					break;
				}

				case PatientOrderAlertsEnum.HAD: {
					item.show_had_form = true;
					alertContent.title$ = this._translocoService.selectTranslate(
						"medication_had_form_alert",
						{
							drug_item_name: currentItem.item_name
						},
						"opd"
					);
					titleString = this._translocoService.translate("had_dosage", {}, "opd");
					message = this._translocoService.translate(
						"medication_had_form_alert",
						{
							drug_item_name: currentItem.item_name
						},
						"opd"
					);
					break;
				}

				case PatientOrderAlertsEnum.DUE: {
					item.show_due_form = true;
					alertContent.title = item.notify_message;
					alertContent.title$ = this._translocoService.selectTranslate(
						"medication_due_form_alert",
						{
							drug_item_name: currentItem.item_name
						},
						"opd"
					);
					titleString = this._translocoService.translate("due_full_form", {}, "opd");
					message = this._translocoService.translate(
						"medication_due_form_alert",
						{
							drug_item_name: currentItem.item_name
						},
						"opd"
					);
					break;
				}

				case PatientOrderAlertsEnum.ORDER_CONFIRM: {
					alertContent.title = item.notify_message;
					break;
				}

				case PatientOrderAlertsEnum.AUTHORIZED_PATIENT: {
					alertContent.title$ = this._translocoService.selectTranslate(
						"medication_unauthorized_patient_alert",
						{},
						"opd"
					);
					titleString = this._translocoService.translate("unauthorized_patient", {}, "opd");
					message = this._translocoService.translate("medication_unauthorized_patient_alert_no_title", {}, "opd");
					break;
				}

				case PatientOrderAlertsEnum.AUTHORIZED_USER: {
					alertContent.title$ = this._translocoService.selectTranslate(
						"medication_unauthorized_user_alert",
						{},
						"opd"
					);
					titleString = this._translocoService.translate("unauthorized_user", {}, "opd");
					message = this._translocoService.translate("medication_unauthorized_user_alert_no_title", {}, "opd");
					break;
				}

				case PatientOrderAlertsEnum.DRUG_CONTROL_PSYCHOTROPIC: {
					item.show_psychotropic_form = true;
					alertContent.title$ = this._translocoService.selectTranslate("drug_pyschotropic_message", {}, "shared");
					message = this._translocoService.translate("drug_pyschotropic_message", {}, "shared");
					break;
				}

				case PatientOrderAlertsEnum.DRUG_CONTROL_NARCOTIC: {
					item.show_narcotic_form = true;
					alertContent.title$ = this._translocoService.selectTranslate("drug_naucrotic_message", {}, "shared");
					message = this._translocoService.translate("drug_naucrotic_message", {}, "shared");
					break;
				}

				case PatientOrderAlertsEnum.DRUG_INTERACTION: {
					const dynamicKeys: IDrugInteractionAlert = item.notify_values as IDrugInteractionAlert;
					alertContent.title$ = this._translocoService.selectTranslate(
						dynamicKeys?.note ? "drug_interaction_alert_with_note" : "drug_interaction_alert",
						dynamicKeys,
						"opd"
					);
					titleString = this._translocoService.translate("drug_interaction", {}, "opd");
					message = this._translocoService.translate("drug_interaction_alert_no_title", dynamicKeys, "opd");
					item.additional_message = dynamicKeys.note;
					item.severity = dynamicKeys.severity;
					icon = "drug-interaction";
					break;
				}

				case PatientOrderAlertsEnum.DRUG_ALLERGY: {
					const dynamicKeys: IDrugAllergyAlert = item.notify_values as IDrugAllergyAlert;
					dynamicKeys.severity = dynamicKeys?.severity ?? "Mild";
					dynamicKeys.generic_name = dynamicKeys?.generic_name ?? currentItem?.generic_name[0]?.generic_name;
					dynamicKeys.drug_item = dynamicKeys?.drug_item ?? currentItem?.item_name;
					dynamicKeys.order_date = dynamicKeys?.order_date ?? getCurrentDateTime("DD-MM-YYYY");
					alertContent.title$ = this._translocoService.selectTranslate(
						"drug_allergy_alert",
						dynamicKeys,
						"opd"
					);
					titleString = this._translocoService.translate("drug_allergy_alert_tt", {}, "opd");
					message = this._translocoService.translate("drug_allergy_alert", dynamicKeys, "opd");
					icon = "allergy";
					break;
				}

				default:
					if(currentItem.formulary_system_obj?.name === PatientOrderAlertsEnum.NONFORMULARY_DRUG) item.show_non_formulary = true;
					alertContent.title = item.notify_message;
					break;
			}

      if(!item.notify_message) item.notify_message = message;

			item.flag_data = alertContent;
		});
  }

		return notifyItems;
	}


}
