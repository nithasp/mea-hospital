import { finalize, Observable } from "rxjs";

import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { NurseStationFormModel } from "@shared/models/forms/nurse-station.form";
import { NurseStationPayload } from "@shared/models/payload/nurse-station.payload";
import { NurseStationViewModel } from "@shared/models/view/nurse-station.view";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";

import { NurseStationFormComponent } from "./nurse-station-form/nurse-station-form.component";

@Component({
	selector: "app-nurse-station-info",
	templateUrl: "./nurse-station-info.component.html",
	styleUrls: ["./nurse-station-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "facilityResource" }]
})
export class NurseStationInfoComponent extends BaseComponent implements OnInit {
	@ViewChild(NurseStationFormComponent) nurseStationFormComponent: NurseStationFormComponent;

	isSubmitting: boolean = false;
	nurseStationIdUlid: string | null;
	isEditMode: boolean = false;
	facilityResourceType: number;

	constructor(
		private router: Router,
		private route: ActivatedRoute,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private formService: FormService,
		private nurseStationWrapperService: NurseStationWrapperService,
		private masterDataService: MasterDataService
	) {
		super();
	}

	ngOnInit(): void {
		this.handleParams();
		this.getFacilityResourceType();
	}

	handleParams() {
		this.nurseStationIdUlid = this.route.snapshot.paramMap.get("nurseStationIdUlid") || null;
		if (this.nurseStationIdUlid) {
			this.isEditMode = !!this.route.snapshot.data["isEditMode"];
		}
	}

	getFacilityResourceType = () => {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: facilityResourceTypes => {
					this.facilityResourceType = facilityResourceTypes.items.filter(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)[0].idInt as number;
				}
			});
	};

	back() {
		this.navigateToListingWithPageState(this.router, this.isEditMode ? ["../.."] : [".."], {
			relativeTo: this.route
		});
	}

	public checkInactiveCondition() {
		if (this.nurseStationFormComponent.nurseStationFormGroup.value.stationStatus || !this.nurseStationIdUlid) {
			this.saveNurseStation();
			return;
		}

		this.isSubmitting = true;

		this.nurseStationWrapperService
			.checkStationAssociation(this.nurseStationIdUlid as string)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: res => {
					if (!res.canInactivate) {
						const message = this.translocoService.translate(
							"cant_inactivate_station_schedule_available",
							{},
							"facilityResource"
						);
						this.utilityService.showSnackBarCloseLabel(message, "error");
					} else {
						this.saveNurseStation();
					}
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	private saveNurseStation() {
		this.nurseStationFormComponent.nurseStationFormGroup.markAllAsTouched();

		if (
			this.nurseStationFormComponent.nurseStationFormGroup.invalid ||
			(this.isEditMode &&
				this.formService.compareValues(this.nurseStationFormComponent.nurseStationFormGroup.getRawValue()))
		) {
			this.utilityService.scrollToError();
			return;
		}
		this.isSubmitting = true;
		const nurseStationFormData =
			this.nurseStationFormComponent.nurseStationFormGroup.getRawValue() as any as NurseStationFormModel;
		const nurseStationPayload = NurseStationPayload.mapFromFormModel(
			nurseStationFormData,
			this.facilityResourceType,
			this.nurseStationIdUlid as string
		);

		const obs$: Observable<NurseStationViewModel> =
			this.nurseStationWrapperService.addUpdateNurseStation(nurseStationPayload);

		obs$
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isSubmitting = false;
				})
			)
			.subscribe({
				next: () => {
					const message = this.isEditMode
						? this.translocoService.translate(
								`${this.nurseStationFormComponent.nurseStationFormGroup.controls.stationName.value} updated successfully`,
								{},
								"facilityResource"
						  )
						: this.translocoService.translate(
								`${this.nurseStationFormComponent.nurseStationFormGroup.controls.stationName.value} added successfully`,
								{},
								"facilityResource"
						  );
					this.utilityService.showSnackBarCloseLabel(message);
					this.back();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
