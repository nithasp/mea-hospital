import { Component, Input, OnChanges, SimpleChanges } from "@angular/core";
import { CommonModule } from "@angular/common";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { FormControl } from "@angular/forms";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IDoctorInfo } from "@shared/models/interfaces/http/IStaff";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { Person } from "@shared/models/view/person.view";
import { translateFullName } from "@shared/functions/translation.functions";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { getCurrentDateTime, getCurrentLocalTime, parseDate } from "@shared/functions/date.functions";
import { BaseComponent } from "@shared/components/base/base.component";
import { StaffBasicInfoViewModel } from "@shared/models/view/staff.view";
import { AddressTranslationPipe } from "@shared/pipes/address-translation.pipe";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";

@Component({
	selector: "app-doctor-info-block",
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		BlockInfoComponent,
		SelectComponent,
		InputDateComponent,
		PersonComponent,
		InputTextComponent,
		TextInfoComponent,
		IsEmptyPipe,
		AddressTranslationPipe,
		InputTimeComponent
	],
	templateUrl: "./doctor-info-block.component.html",
	styleUrls: ["./doctor-info-block.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class DoctorInfoBlockComponent extends BaseComponent implements OnChanges {
	@Input() organizationId: string;
	@Input() doctorDetails: Person;
	@Input() hospitalName: string;
	@Input() orderDateTime?: string;

	public doctorControlId = new FormControl<string | null>(null);
	public doctorControlValue = new FormControl<string | null>(null);
	public specialtyControl = new FormControl<string | null>(null);
	public licenseNoControl = new FormControl<string | null>(null);
	public orderDateControl = new FormControl<string | null>(getCurrentDateTime("YYYY-MM-DD"));
	public orderTimeControl = new FormControl<string | null>(getCurrentLocalTime("hh:mm A"));
	public staffBasicInfo: StaffBasicInfoViewModel;

	constructor(private staffWrapperService: StaffWrapperService) {
		super();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["doctorDetails"].currentValue) {
			this.doctorControlId.setValue(this.doctorDetails.idUlid);
			this.doctorControlValue.setValue(translateFullName(this.doctorDetails));
			this.licenseNoControl.setValue(this.doctorDetails.licenseNo);
			this.specialtyControl.setValue(this.doctorDetails.specialty);

			this.getStaffBasicInfo();
		}

		if (changes["orderDateTime"].currentValue && this.orderDateTime) {
			this.orderDateControl.setValue(parseDate(this.orderDateTime, "DD-MM-YYYY, hh:mm a", "YYYY-MM-DD"));
			this.orderTimeControl.setValue(parseDate(this.orderDateTime, "DD-MM-YYYY, hh:mm a", "hh:mm a"));
		}
	}

	public doctorList = (pageConfig: ICommonFilters, search: string) => {
		const doctorId = this.doctorControlId.value;
		pageConfig.q.selectedIdOnTop = doctorId ? [doctorId] : [];
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		return this.staffWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig);
	};

	public onDoctorSelection(selectionValue: Array<AutoCompleteOption<IDoctorInfo>> | AutoCompleteOption<IDoctorInfo>) {
		if (!selectionValue) return;
		this.doctorControlId.setValue((selectionValue as AutoCompleteOption<IDoctorInfo>).id as string);
		this.doctorControlValue.setValue(
			((selectionValue as AutoCompleteOption<IDoctorInfo>).value as string) ||
				((selectionValue as AutoCompleteOption<IDoctorInfo>).thaiValue as string)
		);
	}

	private getStaffBasicInfo() {
		this.staffWrapperService
			.getStaff(this.organizationId, this.doctorDetails.idUlid)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.staffBasicInfo = res;
					this.licenseNoControl.setValue(this.staffBasicInfo.professionalNumber);
				}
			});
	}

	public specializationDropdown = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.filters = {
			medicalPartyType: 281,
			orgStaffType: 279
		};
		return this.staffWrapperService.getSpecialization(this.organizationId, pageConfig);
	};
}
