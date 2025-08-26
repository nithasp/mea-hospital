import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { SnackbarService } from "@ui/snackbar/snackbar.service";
import { BaseComponent } from "@shared/components/base/base.component";
import { HolidayFormDataModel, HolidayFormModel } from "@shared/models/forms/holiday.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { HolidayPayload } from "@shared/models/payload/holiday.payload";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { GeneralAdminWrapperService } from "@shared/services/local-services/wrapper/general-admin-wrapper.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { TranslocoService } from "@jsverse/transloco";
import { finalize } from "rxjs/operators";
import { IDeletableEntity } from "@shared/models/interfaces/base/IBase";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { HolidayStatusEnum } from "@shared/enums/holidayStatus.enum";
import { InactiveHolidayDialogComponent } from "../inactive-holiday-dialog/inactive-holiday-dialog.component";
import { DIALOG_WIDTH } from "@shared/constants/utility";
import { HolidayStatusPayload } from "@shared/models/payload/holiday-status.payload";
import { IHolidayStatus } from "@shared/models/interfaces/http/IHoliday";

@Component({
	selector: "app-add-holiday",
	templateUrl: "./add-holiday.component.html",
	styleUrls: ["./add-holiday.component.scss"]
})
export class AddHolidayComponent extends BaseComponent implements OnInit {
	holidayForm: FormGroup<HolidayFormModel>;
	doctorSelectSelectionIndex = 1;
	searchDoctorInStation = false;
	isFetchingHolidayDetails = true;
	isHolidayActive = true;

	deletedInstitution: string[] = [];
	httpInstitutionIds: string[] = [];

	isSaving = false;

	constructor(
		private snackbarService: SnackbarService,
		private formBuilder: FormBuilder,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			organizationId: string;
			holidayStatus: AutoCompleteOption<IMasterData>[];
			holidayId: string;
			isEdit: boolean;
		},
		private matDialogRef: MatDialogRef<AddHolidayComponent>,
		private utilityService: UtilityService,
		private companyWrapperService: CompanyWrapperService,
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private generalAdminWrapperService: GeneralAdminWrapperService
	) {
		super();
	}

	handleHolidayPeriodChange() {
		this.holidayForm.controls.isPeriodDate.setValue(!this.holidayForm.controls.isPeriodDate.value);
	}

	institutesDropdown = (pageConfig: ICommonFilters) => {
		const instituteId = this.holidayForm.controls.institution.value;
		pageConfig.q.selectedIdOnTop = instituteId ? instituteId : [];
		return this.companyWrapperService.getAllInstitutionForAutoComplete(pageConfig);
	};

	ngOnInit() {
		this.initComponent();
		if (this.data?.isEdit && this.data?.holidayId) {
			this.getHolidayDetails();
		} else this.isFetchingHolidayDetails = false;
	}

	getHolidayDetails() {
		this.isFetchingHolidayDetails = true;
		this.generalAdminWrapperService
			.getHolidayDetails(this.data?.holidayId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isFetchingHolidayDetails = false;
				})
			)
			.subscribe({
				next: response => {
					this.httpInstitutionIds = response.institutions;
					const formData = HolidayFormDataModel.mapFormViewModel(response);
					this.isHolidayActive = formData.status;
					this.holidayForm.patchValue(formData);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	initComponent() {
		this.holidayForm = this.formBuilder.group(new HolidayFormModel());
		this.holidayForm.valueChanges.subscribe(value => {
			console.log("holidayForm", value);
		});
	}

	onDialogClose(payload : {statusPayload?: IHolidayStatus, mode: string}) {
		this.matDialogRef.close(payload);
	}

  onStatusAdd(){
    const statusPayload = HolidayStatusPayload.mapForPayload(this.holidayForm.value as HolidayFormDataModel);
    return statusPayload;
  }

	onAdd() {
		this.holidayForm.markAllAsTouched();
		if (this.holidayForm.invalid) {
			return;
		}
		this.isSaving = true;
		const payload = HolidayPayload.mapForPayload(this.holidayForm.value as HolidayFormDataModel);
		payload.holidayStatus = this.getHolidayStatus();
		if (this.data.holidayId) {
			payload.id = this.data.holidayId;
		}
		payload.locations = this.getInstitutionPayload();
		payload.organizationIdUlid = this.data.organizationId;
		this.generalAdminWrapperService
			.addHoliday(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isSaving = false;
				})
			)
			.subscribe({
				next: response => {
					this.utilityService.showSnackBarCloseLabel(
						this.translocoService.translate(`New holiday has been saved successfully.`, {}, "shared")
					);
          if(payload.id){
					  this.onDialogClose({statusPayload: this.onStatusAdd(), mode: "edit"});
          }
          else{
					  this.onDialogClose({mode: "add"});
          }
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	onDelete() {
		if (this.data.isEdit && this.isHolidayActive) {
			return;
		}
		this.matDialog
			.open(InactiveHolidayDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					isDelete: true,
					title: this.translocoService.translate(`Delete Entry`, {}, "shared"),
					description: this.translocoService.translate(
						`Once deleted, this data cannot be recovered again, are you sure	you want to delete this entry?`,
						{},
						"shared"
					),
					buttonText: this.translocoService.translate(`Delete`, {}, "shared"),
					icon: "delete",
					holidayId: this.data.holidayId,
					holidayStatus: this.data.holidayStatus
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (!response) return;
					this.onDialogClose({statusPayload: this.onStatusAdd(), mode: "delete"});
				}
			});
	}

	getHolidayStatus() {
		if (this.holidayForm.controls.status.value) {
			return this.data.holidayStatus.find(item => item.value === HolidayStatusEnum.ACTIVE)?.id;
		}
		return this.data.holidayStatus.find(item => item.value === HolidayStatusEnum.INACTIVE)?.id;
	}

	getInstitutionPayload(): IDeletableEntity<string, string> {
		if (!this.httpInstitutionIds.length) {
			return { items: this.holidayForm.controls.institution.value as string[], deletedItems: [] };
		}
		const selectedInstitution = this.holidayForm.controls.institution.value as string[];
		const deletedItems: string[] = (this.httpInstitutionIds as string[]).filter(
			item => !selectedInstitution.includes(item)
		) as string[];
		const newItems = (selectedInstitution as string[]).filter(
			item => !this.httpInstitutionIds.includes(item) && !deletedItems.includes(item)
		);
		return { items: newItems, deletedItems: deletedItems };
	}
}
