import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { DiagnosisForm, DiagnosisFormModel } from "./examination-note.form";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IIpdDischargeSummaryView } from "../view/ipd-discharge-summary.view";
import { IIpdAdmissionNotePhysicalExamAndHistoryView } from "../view/ipd-admission-note-physical-exam-and-history.view";
import { formatDate, getCurrentLocalDateTime, parseDate } from "@shared/functions";
import { DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { AttachmentV2ViewModel } from "../view/attachementv2.view";
import { DischargeType } from "@shared/enums/discharge-type.enum";
import { DischargeSummaryStatusEnum } from "@shared/enums/discharge-summary-status.enum";

export interface IIpdDischargeSummaryForm {
	id: FormControl<number | null>;
	diagnosis: FormArray<FormGroup<DiagnosisForm>>;
	patientStatusOnDischarge: FormControl<number | null>;
	dischargeType: FormControl<number | null>;
	dischargeDate: FormControl<string | null>;
	dischargeTime: FormControl<string | null>;
	deadDate: FormControl<string | null>;
	deadTime: FormControl<string | null>;
	nameOfTheHospitalToTransfer: FormControl<string | null>;
	dischargeNote: FormControl<string | null>;
	doctorUuid: FormControl<string | null>;
	doctorName: FormControl<string | null>;
	dischargeOrders: FormArray<FormGroup<IMasterDataEnumTypeV2>>;
	dischargeInitOrders: FormControl<Array<number> | null>;
	uploadedDocuments: FormControl<Array<AttachmentV2ViewModel> | null>;
	uploadDocumentNote: FormControl<string | null>;
  reverseReason: FormControl<string | null>;
}

export interface IMasterDataEnumTypeV2 {
	metaData: FormControl<AutoCompleteOption<any> | null>;
	checked: FormControl<boolean | null>;
}

export class IpdDischargeSummaryForm implements IIpdDischargeSummaryForm {
	id: FormControl<number | null> = new FormControl(null);
	diagnosis: FormArray<FormGroup<DiagnosisForm>> = new FormArray<FormGroup<DiagnosisForm>>([]);
	patientStatusOnDischarge: FormControl<number | null> = new FormControl(null, Validators.required);
	dischargeType: FormControl<number | null> = new FormControl(null, Validators.required);
	dischargeDate: FormControl<string | null> = new FormControl(getCurrentLocalDateTime(), Validators.required);
	dischargeTime: FormControl<string | null> = new FormControl(
		getCurrentLocalDateTime("HH:mm"),
		Validators.required
	);
	deadDate: FormControl<string | null> = new FormControl(null, Validators.required);
	deadTime: FormControl<string | null> = new FormControl(null, Validators.required);
	nameOfTheHospitalToTransfer: FormControl<string | null> = new FormControl(null);
	dischargeNote: FormControl<string | null> = new FormControl(
		null,
		Validators.maxLength(DISCHARGE_NOTE_MAXLENGTH_VALIDATOR)
	);
	doctorUuid: FormControl<string | null> = new FormControl(null);
	doctorName: FormControl<string | null> = new FormControl(null);
	dischargeOrders: FormArray<FormGroup<IMasterDataEnumTypeV2>> = new FormArray<FormGroup<IMasterDataEnumTypeV2>>([]);
	dischargeInitOrders: FormControl<Array<number> | null> = new FormControl([]);
	uploadedDocuments: FormControl<Array<AttachmentV2ViewModel> | null> = new FormControl([]);
	uploadDocumentNote: FormControl<string | null> = new FormControl(
		null,
		Validators.maxLength(UPLOAD_DOCUMENT_NOTE_MAXLENGTH_VALIDATOR)
	);
	reverseReason: FormControl<string | null> = new FormControl(null);

	constructor(primaryDoctorUuid: string | null = null) {
		this.doctorUuid.setValue(primaryDoctorUuid);
	}

	static mapFromViewModel(
		viewData: IIpdDischargeSummaryView,
		viewDataAdmissionNote: IIpdAdmissionNotePhysicalExamAndHistoryView | undefined,
		primaryDoctorUuid: string | null = null
	) {
		const formData: IIpdDischargeSummaryForm = new IpdDischargeSummaryForm();

		formData.id.setValue(viewData.id ?? null);
		formData.diagnosis = (viewDataAdmissionNote?.diagnosis ?? []).length
			? new FormArray(
					viewDataAdmissionNote!.diagnosis!.map(element => new FormGroup(DiagnosisFormModel.mapFromViewModel(element!)))
			  )
			: new FormArray<FormGroup<DiagnosisForm>>([]);
		formData.patientStatusOnDischarge.setValue(viewData.patientStatus?.id ?? null);
		formData.dischargeType.setValue(viewData.dischargeType?.id ?? null);
		formData.dischargeDate.setValue(
			viewData.dischargeDate ? parseDate(viewData.dischargeDate, DAYJS_DATE_FORMAT) : getCurrentLocalDateTime()
		);
		formData.dischargeTime.setValue(viewData.dischargeTime ?? getCurrentLocalDateTime("HH:mm"));
		formData.deadDate.setValue(viewData.deceasedOn ? parseDate(viewData.deceasedOn, "YYYY-MM-DD HH:mm:ss") : null);
		formData.deadTime.setValue(
			viewData.deceasedOn ? parseDate(viewData.deceasedOn, "YYYY-MM-DD HH:mm:ss", "HH:mm") : null
		);
		formData.nameOfTheHospitalToTransfer.setValue(viewData.hospitalToTransfer);
		formData.doctorUuid.setValue(viewData.approvedBy ?? primaryDoctorUuid);
		formData.dischargeInitOrders.setValue(
			(viewData?.dischargeOrder ?? []).length ? viewData?.dischargeOrder!.map(element => element.id) : []
		);
		formData.uploadedDocuments.setValue((viewData?.images ?? []).length ? viewData?.images : []);
		formData.uploadDocumentNote.setValue(viewData.documentNote);
		formData.dischargeNote.setValue(viewData.dischargeNote);
		formData.reverseReason.setValue(viewData.reverseReason);

		if (viewData.dischargeType?.name !== DischargeType.DEAD) {
			formData.deadDate.disable();
			formData.deadTime.disable();
		}

		if (viewData.dischargeSummaryStatus?.name === DischargeSummaryStatusEnum.COMPLETED) {
			formData.diagnosis.disable();
			formData.dischargeType.disable();
			formData.patientStatusOnDischarge.disable();
			formData.dischargeDate.disable();
			formData.dischargeTime.disable();
			formData.deadDate.disable();
			formData.deadTime.disable();
			formData.nameOfTheHospitalToTransfer.disable();
			formData.dischargeNote.disable();
			formData.doctorUuid.disable();
			formData.dischargeOrders.disable();
			formData.dischargeInitOrders.disable();
		}

		return formData;
	}
}

export class MasterDataEnumTypeFormV2 implements IMasterDataEnumTypeV2 {
	metaData: FormControl<AutoCompleteOption<any> | null> = new FormControl(null);
	checked: FormControl<boolean | null> = new FormControl(null);

	static mapFromViewModel(viewData: AutoCompleteOption<any>, checked: boolean = false) {
		const formData: IMasterDataEnumTypeV2 = new MasterDataEnumTypeFormV2();

		formData.checked.setValue(checked);
		formData.metaData.setValue(viewData);

		return formData;
	}
}

export const DISCHARGE_NOTE_MAXLENGTH_VALIDATOR = 1000;
export const UPLOAD_DOCUMENT_NOTE_MAXLENGTH_VALIDATOR = 2000;
