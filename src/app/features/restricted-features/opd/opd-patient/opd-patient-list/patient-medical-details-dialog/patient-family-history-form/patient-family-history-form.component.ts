import { Observable } from "rxjs";
import { finalize } from "rxjs/operators";

import { Component, Input, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { RelatedPersonTypeEnum } from "@shared/enums/related-person-type.enum";
import { PatientFamilyHistoryForm } from "@shared/models/forms/patient-family-history.form";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { PatientFamilyHistoryViewModel } from "@shared/models/view/patient-family-history.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { PatientHealthStatusWrapperService } from "@shared/services/local-services/wrapper/patient-health-status-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";

export interface FamilyHistoryDetails {
	note: string | null;
	patientFamilyHistoryDetails: FamilyHistoryDetail[];
}

export interface FamilyHistoryDetail {
	patientRelation: number;
	titles: string[];
}

@Component({
	selector: "app-patient-family-history-form",
	templateUrl: "./patient-family-history-form.component.html",
	styleUrls: ["./patient-family-history-form.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PatientFamilyHistoryFormComponent extends BaseComponent implements OnInit {
	@Input() patientId: string;
	patientFamilyHistoryForm: FormGroup<PatientFamilyHistoryForm>;
	patientFamilyHistoryViewModel: PatientFamilyHistoryViewModel;
	relationData: IMasterData[] = [];
	diseaseOfFather: string[] = [];
	diseaseOfOther: string[] = [];
	diseaseOfSibling: string[] = [];
	diseaseOfMother: string[] = [];
	updatedByValue: IRecordedBy;
	diseaseByRelation: { [key: string]: string[] } = {
		[RelatedPersonTypeEnum.MOTHER]: this.diseaseOfMother,
		[RelatedPersonTypeEnum.FATHER]: this.diseaseOfFather,
		[RelatedPersonTypeEnum.SIBLINGS]: this.diseaseOfSibling,
		[RelatedPersonTypeEnum.OTHER]: this.diseaseOfOther
	};
	isLoading: boolean = false;

	constructor(
		private formBuilder: FormBuilder,
		private masterDataService: MasterDataService,
		private utilityService: UtilityService,
		private patientHealthStatusWrapperService: PatientHealthStatusWrapperService
	) {
		super();
	}

	ngOnInit(): void {
		this.initForm();
		this.getPatientRelation();
		this.getPatientFamilyHistory();
	}

	initForm() {
		this.patientFamilyHistoryForm = this.formBuilder.group(new PatientFamilyHistoryForm());
	}

	getPatientRelation() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.PATIENT_RELATION)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					response.items.map(items => {
						this.relationData.push(items);
					});
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	getPatientFamilyHistory() {
		this.isLoading = true;
		this.patientHealthStatusWrapperService
			.getFamilyHistory(this.patientId)
			.pipe(
				this.pickUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.patientFamilyHistoryViewModel = response;
					this.patientFamilyHistoryForm.controls.note.patchValue(response?.note);
					response.patientFamilyHistoryDetails.forEach(item => {
						const relationLabel = item.patientRelation.label;
						if (this.diseaseByRelation.hasOwnProperty(relationLabel)) {
							this.diseaseByRelation[relationLabel].push(item.title);
						}
					});
				}
			});
	}

  focusNextField(nextField: InputTextComponent | null) {
    if (nextField) {
      nextField.focusInput();
    }
  }

	onSubmitHandler(): Observable<boolean> {
		let fatherPayload: FamilyHistoryDetail = {} as FamilyHistoryDetail;
		let motherPayload: FamilyHistoryDetail = {} as FamilyHistoryDetail;
		let siblingPayload: FamilyHistoryDetail = {} as FamilyHistoryDetail;
		let otherPayload: FamilyHistoryDetail = {} as FamilyHistoryDetail;

		this.relationData.map(relation => {
			if (relation.label === RelatedPersonTypeEnum.FATHER) {
				fatherPayload = {
					patientRelation: relation.idInt,
					titles: this.diseaseOfFather
				};
			}
			if (relation.label === RelatedPersonTypeEnum.MOTHER) {
				motherPayload = {
					patientRelation: relation.idInt,
					titles: this.diseaseOfMother
				};
			}
			if (relation.label === RelatedPersonTypeEnum.SIBLINGS) {
				siblingPayload = {
					patientRelation: relation.idInt,
					titles: this.diseaseOfSibling
				};
			}
			if (relation.label === RelatedPersonTypeEnum.OTHER) {
				otherPayload = {
					patientRelation: relation.idInt,
					titles: this.diseaseOfOther
				};
			}
		});

		const payload: FamilyHistoryDetails = {
			note: (this.patientFamilyHistoryForm.controls.note.value as string) || null,
			patientFamilyHistoryDetails: [otherPayload, siblingPayload, motherPayload, fatherPayload]
		};
		return this.patientHealthStatusWrapperService
			.addPatientFamilyHistory(this.patientId, payload)
			.pipe(this.pickFirstOrUntil());
	}

	addFatherData() {
		const data = this.patientFamilyHistoryForm.controls.fatherDiseaseTitle.value;
		if (data) {
			this.diseaseOfFather.push(data as string);
			this.patientFamilyHistoryForm.controls.fatherDiseaseTitle.reset();
		}
	}

	addMotherData() {
		const data = this.patientFamilyHistoryForm.controls.motherDiseaseTitle.value;
		if (data) {
			this.diseaseOfMother.push(data as string);
			this.patientFamilyHistoryForm.controls.motherDiseaseTitle.reset();
		}
	}

	addSiblingData() {
		const data = this.patientFamilyHistoryForm.controls.siblingDiseaseTitle.value;
		if (data) {
			this.diseaseOfSibling.push(data as string);
			this.patientFamilyHistoryForm.controls.siblingDiseaseTitle.reset();
		}
	}

	addOtherData() {
		const data = this.patientFamilyHistoryForm.controls.otherDiseaseTitle.value;
		if (data) {
			this.diseaseOfOther.push(data as string);
			this.patientFamilyHistoryForm.controls.otherDiseaseTitle.reset();
		}
	}

	setDiseaseOfFather(diseaseOfFather: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.patientFamilyHistoryForm.controls.diseaseOfFatherChips.patchValue(
			diseaseOfFather as Array<AutoCompleteOption<any>>
		);
	}

	removedDiseaseOfFatherChip(diseaseOfFatherChip: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.patientFamilyHistoryForm.controls.diseaseOfFatherChips.patchValue(
			diseaseOfFatherChip as Array<AutoCompleteOption<any>>
		);
	}

	setDiseaseOfMother(diseaseOfMother: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.patientFamilyHistoryForm.controls.diseaseOfMotherChips.patchValue(
			diseaseOfMother as Array<AutoCompleteOption<any>>
		);
	}

	removedDiseaseOfMotherChip(diseaseOfMotherChip: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.patientFamilyHistoryForm.controls.diseaseOfMotherChips.patchValue(
			diseaseOfMotherChip as Array<AutoCompleteOption<any>>
		);
	}

	setDiseaseOfSiblings(diseaseOfSiblingsChips: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.patientFamilyHistoryForm.controls.diseaseOfSiblingsChips.patchValue(
			diseaseOfSiblingsChips as Array<AutoCompleteOption<any>>
		);
	}

	removedDiseaseOfSiblingsChip(diseaseOfSiblingsChip: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.patientFamilyHistoryForm.controls.diseaseOfSiblingsChips.patchValue(
			diseaseOfSiblingsChip as Array<AutoCompleteOption<any>>
		);
	}

	setDiseaseOfOther(diseaseOfOther: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.patientFamilyHistoryForm.controls.diseaseOfOtherChips.patchValue(
			diseaseOfOther as Array<AutoCompleteOption<any>>
		);
	}

	removedDiseaseOfOtherChip(diseaseOfOtherChip: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.patientFamilyHistoryForm.controls.diseaseOfOtherChips.patchValue(
			diseaseOfOtherChip as Array<AutoCompleteOption<any>>
		);
	}

	deleteDataInFatherChip(title: string) {
		this.diseaseOfFather = this.diseaseOfFather.filter(item => item !== title);
	}

	deleteDataInMotherChip(title: string) {
		this.diseaseOfMother = this.diseaseOfMother.filter(item => item !== title);
	}

	deleteDataInSiblingChip(title: string) {
		this.diseaseOfSibling = this.diseaseOfSibling.filter(item => item !== title);
	}

	deleteDataInOtherChip(title: string) {
		this.diseaseOfOther = this.diseaseOfOther.filter(item => item !== title);
	}
}
