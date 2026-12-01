import { EMPTY, Subscription, switchMap } from "rxjs";
import { GetCompanyNameService } from "src/app/features/restricted-features/payer-type/shared/services/get-company-name.service";

import { DialogRef } from "@angular/cdk/dialog";
import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { MatTooltipModule } from "@angular/material/tooltip";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { OrDischargeForm } from "@shared/models/forms/or-discharge.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { AttachmentViewComponent } from "@ui/attachment-view/attachment-view.component";
import { ButtonComponent } from "@ui/button/button.component";
import { ButtonToggleComponent } from "@ui/button-toggle/button-toggle.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { BlockInfoComponent } from "../../../../../../../ui/blocks/block-info/block-info.component";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";

@Component({
	standalone: true,
	selector: "app-discharge-model",
	templateUrl: "./discharge-model.component.html",
	styleUrls: ["./discharge-model.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "operation" }],
	imports: [
		CommonModule,
		ModalComponent,
		TextInfoComponent,
		ButtonComponent,
		IconComponent,
		TranslocoModule,
		IsEmptyPipe,
		AttachmentViewComponent,
		LoaderContentComponent,
		CardComponent,
		InputRadioComponent,
		InputCheckboxComponent,
		InputDateComponent,
		InputTextareaComponent,
		SelectComponent,
		DialogComponent,
		ChipSetComponent,
		ChipStatusComponent,
		GenericTableModule,
		TableBaseComponent,
		InputTextComponent,
		MatDialogModule,
		MatMenuModule,
		MatTooltipModule,
		ButtonToggleComponent,
		InputSlideToggleComponent,
		InputTimeComponent,
		BlockInfoComponent,
		ReactiveFormsModule
	]
})
export class DischargeModelComponent extends BaseComponent implements AfterViewInit, OnInit {
	private companyDetails?: CompanyViewModel;
	public modelForm: FormGroup<OrDischargeForm>;
	public requestId: number;
	private subscription: Subscription = new Subscription();
  public transferData : IRadio[] = [];

	booleanData1 = [
		{
			value: "Y",
			label: "Yes",
			checked: false
		},
		{
			value: "N",
			label: "No",
			checked: false
		}
	];
	booleanData2 = [
		{
			value: "Y",
			label: "Yes",
			checked: false
		},
		{
			value: "N",
			label: "No",
			checked: false
		}
	];
	// transferData = [
	// 	{
	// 		value: 180,
	// 		label: "Ward",
	// 		checked: false
	// 	},
	// 	{
	// 		value: 181,
	// 		label: "ICU",
	// 		checked: false
	// 	},
	// 	{
	// 		value: 182,
	// 		label: "Discharge",
	// 		checked: false
	// 	}
	// ];

	useStaffApi = (pageConfig: ICommonFilters, search: string) => {
		if (!pageConfig.q.filters) {
			pageConfig.q.filters = {};
		}
		pageConfig.q.selectedIdOnTop = [];
		return this.staffWrapperService.getAllStaffAutoComplete(this.companyDetails?.idUlid as string, pageConfig);
	};

	constructor(
		private staffWrapperService: StaffWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private fb: FormBuilder,
		private getCompanyNameService: GetCompanyNameService,
		private orPatientListWrapperService: ORPatientListWrapperService,
		private utilityService: UtilityService,
		private router: Router,
		private dialogRef: DialogRef<DischargeModelComponent>,
    private sharedWrapperService : SharedWrapperService
	) {
		super();
	}

	ngAfterViewInit(): void {
		throw new Error("Method not implemented.");
	}

  getEnumData() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.OR_PATIENT_TRANSFER_TO })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.transferData = res.filter(item => item.value != 'RR').map(item => {
            return {value: item.id, checked: false, label: item?.value as string};
          })

				}
			});
	}

	ngOnInit(): void {
		this.subscription.add(
			this.getCompanyNameService.currentNameSource.pipe(this.pickFirstOrUntil()).subscribe(name => {
				this.requestId = +name;
			})
		);

    this.getEnumData();

		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(
				switchMap(response => {
					this.companyDetails = response;
					return EMPTY;
				}),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: response => {},
				error: err => {}
			});

		this.initializeForm();
	}

	initializeForm() {
		this.modelForm = this.fb.group<OrDischargeForm>(new OrDischargeForm());
	}

	closeDialog() {
		this.dialogRef.close();
	}

	public dischargedSelectedChanges(data: any) {
		this.modelForm.controls.discharged_staff_full_name.setValue(data.value);
	}

	public attenderSelectedChanges(data: any) {
		this.modelForm.controls.attender_staff_full_name.setValue(data.value);
	}

	public transferSelectedChanges(data: any) {
		this.modelForm.controls.transfer_staff_full_name.setValue(data.value);
	}

	public transferredSelectedChanges(data: any) {
		this.modelForm.controls.transferred_to_details.setValue(
			this.transferData.find(item => item.value === data)?.label ?? ""
		);
	}

	public convertTimeFormat12To24(timeStr: string): string {
		const [time, meridian] = timeStr.split(" ");

		let [hours, minutes] = time.split(":");

		let hoursNumeric = parseInt(hours, 10);

		if (meridian === "PM" && hoursNumeric < 12) {
			hoursNumeric += 12;
		} else if (meridian === "AM" && hoursNumeric === 12) {
			hoursNumeric = 0;
		}

		const formattedHours = hoursNumeric.toString().padStart(2, "0");
		return `${formattedHours}:${minutes}`;
	}

	onSave() {
		this.modelForm.controls.or_id.setValue(this.requestId);
		this.modelForm.controls.attender_organization_uuid.setValue(this.companyDetails?.idUlid as string);
		this.modelForm.controls.transfer_organization_uuid.setValue(this.companyDetails?.idUlid as string);
		this.modelForm.controls.discharged_organization_uuid.setValue(this.companyDetails?.idUlid as string);

		const endTime = this.modelForm.getRawValue().end_time;
		if (endTime) {
			const formattedEndTime = this.convertTimeFormat12To24(endTime);
			this.modelForm.controls.end_time.setValue(formattedEndTime);
		}

		this.orPatientListWrapperService
			.addDischarge(this.modelForm.getRawValue())
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: () => {
					this.closeDialog();
					this.utilityService.showSnackBarCloseLabel("Discharge Added Successfully");
					this.router.navigate([`operation/operation/patient-list/completed`]);
				},
				error: (err: { error: { data: string | undefined } }) =>
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
