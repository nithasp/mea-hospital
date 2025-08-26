import { finalize, Observable } from "rxjs";

import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import {
	EquipmentDetailsFormModel,
	MaintenanceDetailsFormModel,
	WarrantyDetailsFormModel
} from "@shared/models/forms/equipment.form";
import { EquipmentPayload } from "@shared/models/payload/equipment.payload";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { EquipmentViewModel } from "@shared/models/view/equipment.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { EquipmentWrapperService } from "@shared/services/local-services/wrapper/equipment-wrapper.service";

import { EquipmentFormComponent } from "./equipment-form/equipment-form.component";

@Component({
	selector: "app-equipment-info",
	templateUrl: "./equipment-info.component.html",
	styleUrls: ["./equipment-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "facilityResource" }]
})
export class EquipmentInfoComponent extends BaseComponent implements OnInit {
	@ViewChild(EquipmentFormComponent) equipmentFormComponent: EquipmentFormComponent;

	isSubmitting: boolean = false;
	equipmentIdUlid: string | null;
	isEditMode: boolean = false;
	companyDetails: CompanyViewModel;
	facilityResourceType: number;

	constructor(
		private router: Router,
		private route: ActivatedRoute,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private formService: FormService,
		private equipmentWrapperService: EquipmentWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private autocompleteService: AutocompleteService,
		private masterDataService: MasterDataService
	) {
		super();
	}

	ngOnInit(): void {
		this.handleParams();
		this.loadCompanyDetails();
		this.setFacilityResourceType();
	}

	handleParams() {
		this.equipmentIdUlid = this.route.snapshot.paramMap.get("equipmentIdUlid") || null;
		if (this.equipmentIdUlid) {
			this.isEditMode = !!this.route.snapshot.data["isEditMode"];
		}
	}

	back() {
		this.navigateToListingWithPageState(this.router, this.isEditMode ? ["../.."] : [".."], {
			relativeTo: this.route
		});
	}

	loadCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.companyDetails = response;
				}
			});
	}

	setFacilityResourceType() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: facilityResourceTypes => {
					this.facilityResourceType = facilityResourceTypes.items.filter(
						value => value.label === FacilityResourceTypesEnum.EQUIPMENT
					)[0].idInt as number;
				}
			});
	}

	saveEquipment() {
		this.equipmentFormComponent.equipmentFormGroup.markAllAsTouched();
		if (!this.equipmentFormComponent.locallyAddedMaintenanceDetails.length)
			this.equipmentFormComponent.maintenanceFormGroup.markAllAsTouched();
		this.equipmentFormComponent.maWarrantyFormGroup.markAllAsTouched();

		const updatedFormValue = {
			...this.equipmentFormComponent.equipmentFormGroup.value,
			...this.equipmentFormComponent.locallyAddedMaintenanceDetails,
			...this.equipmentFormComponent.maWarrantyFormGroup.value
		};

		if (
			this.equipmentFormComponent.equipmentFormGroup.invalid ||
			!this.equipmentFormComponent.locallyAddedMaintenanceDetails.length ||
			this.equipmentFormComponent.maWarrantyFormGroup.invalid ||
			(this.isEditMode && this.formService.compareValues(updatedFormValue))
		) {
			this.utilityService.scrollToError();
			return;
		}
		this.isSubmitting = true;
		const equipmentDetailsFormData = this.equipmentFormComponent.equipmentFormGroup.value as EquipmentDetailsFormModel;
		let maintenanceDetailsFormData: MaintenanceDetailsFormModel[] = [];
		const warrantyDetailsFormData = this.equipmentFormComponent.maWarrantyFormGroup.value as WarrantyDetailsFormModel;

		const equipmentPayload = EquipmentPayload.mapFromFormModel(
			equipmentDetailsFormData,
			this.facilityResourceType,
			this.companyDetails.idUlid,
			this.equipmentIdUlid as string
		);

		if (this.isEditMode) {
			maintenanceDetailsFormData = this.checkChanges(
				this.equipmentFormComponent.initialMaintenanceDetails.sort(),
				this.equipmentFormComponent.locallyAddedMaintenanceDetails.sort()
			);
		} else {
			maintenanceDetailsFormData = this.equipmentFormComponent
				.locallyAddedMaintenanceDetails as MaintenanceDetailsFormModel[];
		}

		equipmentPayload.mapMaintenanceDetails(
			maintenanceDetailsFormData,
			this.equipmentFormComponent.deletedMaintenanceDetails
		);
		equipmentPayload.mapWarrantyDetails(
			warrantyDetailsFormData,
			this.equipmentFormComponent.maWarrantyFormGroup.controls.idUlid.value
		);

		const obs$: Observable<EquipmentViewModel> = this.equipmentWrapperService.addUpdateEquipment(equipmentPayload);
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
						? this.translocoService.translate("Equipment updated successfully", {}, "facilityResource")
						: this.translocoService.translate("Equipment added successfully", {}, "facilityResource");
					this.utilityService.showSnackBarCloseLabel(message);
					this.back();
				},
				error: err => {
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	checkChanges = (
		initialArray: MaintenanceDetailsFormModel[],
		updateArray: MaintenanceDetailsFormModel[]
	): MaintenanceDetailsFormModel[] => {
		let payload: MaintenanceDetailsFormModel[] = [];
		updateArray.forEach(updatedObj => {
			const initialObj = initialArray.find(initialObj => initialObj.maintenanceID === updatedObj.maintenanceID);

			if (!initialObj) {
				updatedObj.hasUpdated = false;
				payload.push(updatedObj);
			} else if (
				/* TODO: Change this logic to JSON.stringify(updatedObj) !== JSON.stringify(initialObj) */
				updatedObj.maintenanceID !== initialObj.maintenanceID ||
				updatedObj.maintenanceDate !== initialObj.maintenanceDate ||
				updatedObj.calibration !== initialObj.calibration ||
				updatedObj.serviceStatusId !== initialObj.serviceStatusId ||
				updatedObj.serviceStatusLabel !== initialObj.serviceStatusLabel ||
				updatedObj.serviceNotes !== initialObj.serviceNotes ||
				updatedObj.addedServices.sort().join(",") !== initialObj.addedServices.sort().join(",") ||
				updatedObj.deletedServices.sort().join(",") !== initialObj.deletedServices.sort().join()
			) {
				updatedObj.hasUpdated = true;
				payload.push(updatedObj);
			}
		});
		return payload;
	};
}
