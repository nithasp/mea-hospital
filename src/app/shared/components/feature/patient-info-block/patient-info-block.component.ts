import { PatientForm } from "src/app/features/restricted-features/patient-referral/core/models/forms/patient.form";
import { IDropdownItemDivision } from "src/app/features/restricted-features/setting/core/interfaces/http/IDropdownItem";
import { MasterDataWrapperService } from "src/app/features/restricted-features/setting/core/services/wrapper/master-data-wrapper.service";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { formatPhoneNumber, formatThaiCitizenID } from "@shared/functions/utility.functions";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

@Component({
	selector: "app-patient-info-block",
	standalone: true,
	imports: [
		CommonModule,
		ReactiveFormsModule,
		TranslocoModule,
		BlockInfoComponent,
		ButtonComponent,
		InputTextComponent,
		IconComponent,
		TextInfoComponent,
		IsEmptyPipe,
		SelectComponent
	],
	templateUrl: "./patient-info-block.component.html",
	styleUrls: ["./patient-info-block.component.scss"]
})
export class PatientInfoBlockComponent extends BaseComponent implements OnInit {
	@Input() formGroupPatient: FormGroup<PatientForm>;
	@Input() isReadOnly: boolean;
	@Input() isViewMode: boolean;
	@Input() isEmployee: boolean | undefined;
	@Input() isPersonnelInside: boolean | undefined;

	@Output() clearPatientDataEvent = new EventEmitter();

	divisionOptions: AutoCompleteOption<IDropdownItemDivision>[] = [];
	formatThaiCitizenID = formatThaiCitizenID;
	formatPhoneNumber = formatPhoneNumber;

	constructor(private masterDataWrapperService: MasterDataWrapperService) {
		super();
	}
	ngOnInit() {
		this.getDivision();
	}

	onClearPatientData() {
		this.clearPatientDataEvent.emit();
	}

	onFocusCitizenID(val: any) {
		const citizenId = this.formGroupPatient.controls.citizen_id.value;
		const newCitizenId = citizenId.replaceAll("-", "");
		this.formGroupPatient.controls.citizen_id.patchValue(newCitizenId);
		// NOTE: remove Validators.pattern while typing
		this.formGroupPatient.controls.citizen_id.setValidators([Validators.minLength(13), Validators.maxLength(17)]);
		this.formGroupPatient.controls.citizen_id.updateValueAndValidity();
	}

	onBlurCitizenID(val: any) {
		const citizenId = this.formGroupPatient.controls.citizen_id.value;
		this.formGroupPatient.controls.citizen_id.patchValue(this.formatThaiCitizenID(citizenId));
		// NOTE: add Validators.pattern after done typing
		this.formGroupPatient.controls.citizen_id.setValidators([
			Validators.minLength(13),
			Validators.maxLength(17),
			Validators.pattern("[1-8]-[0-9]{4}-[0-9]{5}-[0-9]{2}-[0-9]")
		]);
		this.formGroupPatient.controls.citizen_id.updateValueAndValidity();
	}

	onFocusPhone(val: any) {
		const phone = this.formGroupPatient.controls.mobile.value;
		const newPhone = phone ? phone.replaceAll("-", "") : phone;
		this.formGroupPatient.controls.mobile.patchValue(newPhone);
	}

	onBlurPhone(val: any) {
		const phone = this.formGroupPatient.controls.mobile.value || "";
		this.formGroupPatient.controls.mobile.patchValue(this.formatPhoneNumber(phone));
	}

	private getDivision() {
		this.masterDataWrapperService.getDivision().subscribe({
			next: response => {
				this.divisionOptions = response;
			}
		});
	}
}
