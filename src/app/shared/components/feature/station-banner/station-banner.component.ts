import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ProfileHeaderComponent } from "@layout/profile-header/profile-header.component";
import { TranslocoModule } from "@jsverse/transloco";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { BaseComponent } from "@shared/components/base/base.component";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { StaffBasicInfoViewModel } from "@shared/models/view/staff.view";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { finalize, switchMap } from "rxjs";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { NurseStationFormModel } from "@shared/models/forms/nurse-station.form";
import { NurseStationViewModel } from "@shared/models/view/nurse-station.view";

@Component({
	selector: "app-station-banner",
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		ButtonComponent,
		IconComponent,
		IsEmptyPipe,
		ChipSetComponent,
		ChipStatusComponent,
		ProfileHeaderComponent,
		AvatarComponent,
		PersonComponent,
		IsEmptyPipe,
		LoaderContentComponent
	],
	templateUrl: "./station-banner.component.html",
	styleUrls: ["./station-banner.component.scss"]
})
export class StationBannerComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Output() stationBannerResponse: EventEmitter<{
		compantDetails: CompanyViewModel;
		stationDetails: NurseStationViewModel;
	}> = new EventEmitter<{ compantDetails: CompanyViewModel; stationDetails: NurseStationViewModel }>();
	@Input() nurseStationIdUlid: string;

	public statusEnum = StatusEnum;
	public companyDetails: CompanyViewModel;
	public stationDetails: NurseStationViewModel = {} as NurseStationViewModel;
	public isLoading = false;
	public specializationValue: IChipSet[] = [];

	constructor(
		private utilityService: UtilityService,
		private sharedWrapperService: SharedWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private staffWrapperService: StaffWrapperService,
		private nurseStationWrapperService: NurseStationWrapperService
	) {
		super();
	}

	ngOnInit() {}

	ngAfterViewInit(): void {
		this.loadStationData();
	}

	public loadStationData() {
		this.isLoading = true;
		this.nurseStationWrapperService
			.getNurseStation(this.nurseStationIdUlid as string)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.stationDetails = response;
					this.stationBannerResponse.emit({ compantDetails: this.companyDetails, stationDetails: response });
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
