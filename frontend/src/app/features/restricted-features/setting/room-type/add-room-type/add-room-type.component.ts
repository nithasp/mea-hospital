import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import {TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { FormService } from '@shared/services/global-services/base/form.service';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { MasterDataWrapperService } from '../../core/services/wrapper/master-data-wrapper.service';
import { HospitalTypeFormModalComponent } from '../../hospital-type/hospital-type-form-modal/hospital-type-form-modal.component';
import { RoomTypeForm, RoomTypeFormModel } from '../../core/models/forms/roomType.form';
import { RoomTypeViewModal } from '../../core/models/views/roomType.view';
import { RoomTypePayload, UpdateRoomTypePayload } from '../../core/models/payloads/roomType.payload';
import { finalize } from 'rxjs';
import { RoomTypeWrapperService } from '../../core/services/wrapper/room-type-wrapper.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';

@Component({
  selector: 'app-add-room-type',
  templateUrl: './add-room-type.component.html',
  styleUrls: ['./add-room-type.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "setting" }]
})
export class AddRoomTypeComponent extends BaseComponent implements OnInit {
  formGroup: FormGroup<RoomTypeForm>;
  isEditMode = this.data.isEditMode;
  public isLoading = false;
	public statusEnum = StatusEnum;
	public updated_at: string | undefined;
	public updated_by: string | undefined;
  public room_id: any;

  constructor(
		private fb: FormBuilder,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<HospitalTypeFormModalComponent>,
    private roomTypeServiceWrapper: RoomTypeWrapperService,
		private formService: FormService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			isEditMode: boolean;
			id: number;
		}
	) {
		super();
	}

  public addRoomType() {
		this.formGroup.markAllAsTouched();
		if (this.formGroup.invalid) {
			return;
		}
		this.isLoading = true;
		const payload = RoomTypePayload.mapFromFormModel(this.formGroup.getRawValue() as RoomTypeFormModel);
		this.roomTypeServiceWrapper
			.addRoomType(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"room_type_added_successfully",
						{},
						"setting"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

  public updateRoomType() {
    this.formGroup.markAllAsTouched();
		if (
			this.formGroup.invalid ||
			(this.data.isEditMode && this.formService.compareValues(this.formGroup.value, this.matDialogRef))
		) {
			return;
		}
		this.isLoading = true;
		const payload = UpdateRoomTypePayload.mapFromFormModel(this.formGroup.getRawValue() as RoomTypeFormModel);
    console.log(payload, this.data.id, "edit");
    
		this.roomTypeServiceWrapper
			.updateRoomType(this.data.id, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					const successMessage = this.translocoService.translate(
						"room_type_updated_successfully",
						{},
						"setting"
					);
					this.utilityService.showSnackBarCloseLabel(successMessage);
					this.matDialogRef.close(response);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
  }

  ngOnInit() {
		this.initializeForm();
	}

  initializeForm() {
    this.formGroup = this.fb.group<RoomTypeForm>(new RoomTypeForm());
		if (this.data.isEditMode && this.data.id) {
			this.isLoading = true;
			this.roomTypeServiceWrapper
				.getRoomTypeById(this.data.id)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: response => {
            console.log(response);
            this.room_id = response.id;
						this.updated_at = response.updated_at;
						this.updated_by = response.updated_by_name;
						this.formGroup.patchValue(RoomTypeFormModel.mapFromViewModel(response));
					},
					error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
				});
			this.formService.setInitialFormValue(this.formGroup.value);
		}
	}
}
