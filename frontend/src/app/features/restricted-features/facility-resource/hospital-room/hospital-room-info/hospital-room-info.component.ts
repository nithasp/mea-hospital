import { finalize } from "rxjs/operators";

import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { HospitalRoomFormModel } from "@shared/models/forms/hospital-room.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { HospitalRoomPayload } from "@shared/models/payload/hospital-room.payload";
import { FormService } from "@shared/services/global-services/base/form.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { HospitalRoomWrapperService } from "@shared/services/local-services/wrapper/hospital-room-wrapper.service";

import { HospitalRoomFormComponent } from "./hospital-room-form/hospital-room-form.component";

@Component({
	selector: "app-hospital-room-info",
	templateUrl: "./hospital-room-info.component.html",
	styleUrls: ["./hospital-room-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "facilityResource" }]
})
export class HospitalRoomInfoComponent extends BaseComponent implements OnInit {
	isSubmitting: boolean = false;
	hospitalRoomIdUlid: string | null;
	isEditMode: boolean = false;

	pageConfig: ICommonFilters = {
		q: { filters: {}, searches: {}, pageSize: DEFAULT_PAGE_SIZE },
		page: 1
	};

	@ViewChild(HospitalRoomFormComponent) hospitalRoomFormComponent: HospitalRoomFormComponent;

	constructor(
		private router: Router,
		private route: ActivatedRoute,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private formService: FormService,
		private hospitalRoomWrapperService: HospitalRoomWrapperService
	) {
		super();
	}

	ngOnInit(): void {
		this.handleParams();
	}

	handleParams() {
		this.hospitalRoomIdUlid = this.route.snapshot.paramMap.get("hospitalRoomIdUlid") || null;
		if (this.hospitalRoomIdUlid) {
			this.isEditMode = !!this.route.snapshot.data["isEditMode"];
		}
	}

	back() {
		this.navigateToListingWithPageState(this.router, this.isEditMode ? ["../.."] : [".."], {
			relativeTo: this.route
		});
	}

	saveHospitalRoom() {
		this.hospitalRoomFormComponent.hospitalRoomFormGroup.markAllAsTouched();
		if (
			this.hospitalRoomFormComponent.hospitalRoomFormGroup.invalid ||
			(this.isEditMode &&
				this.formService.compareValues(this.hospitalRoomFormComponent.hospitalRoomFormGroup.value, undefined, [
					"resourceContainerId",
					"assignEquipmentTable"
				]))
		) {
			this.utilityService.scrollToError();
			return;
		}
		this.isSubmitting = true;
		const formData = this.hospitalRoomFormComponent.hospitalRoomFormGroup.value as HospitalRoomFormModel;
		const hospitalRoomPayload = HospitalRoomPayload.mapFromFormModel(formData);

		if (this.isEditMode) {
			hospitalRoomPayload.idUlid = this.hospitalRoomIdUlid as string;
		}
		this.hospitalRoomWrapperService
			.addUpdateHospitalRoom(hospitalRoomPayload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isSubmitting = false;
				})
			)
			.subscribe({
				next: () => {
					const message = this.isEditMode
						? this.translocoService.translate("Hospital Room updated successfully", {}, "facilityResource")
						: this.translocoService.translate("Hospital Room added successfully", {}, "facilityResource");
					this.utilityService.showSnackBarCloseLabel(message);
					this.back();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
