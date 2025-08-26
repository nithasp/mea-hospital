import { tap } from "rxjs";

import { Component, Inject, OnInit } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { MODAL_WIDTH_XS } from "@shared/constants/utility";
import { formatToThaiDate } from "@shared/functions/date.functions";
import { numberToCurrency } from "@shared/functions/utility.functions";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IPatient } from "../../../patient-referral/core/interfaces/http/IPatient";
import { DeviceViewModel } from "../../../setting/core/models/views/device.view";
import { AddDeivceModalForm, AddDeivceModalFormModel } from "../../core/models/forms/add-deivce-modal.form";
import { AddDeviceModalPayload, CheckDevicePayload } from "../../core/models/payloads/add-device-modal.payload";
import { RequisitionWrapperService } from "../../core/services/wrapper/requisition-wrapper.service";
import { CheckDeviceAvailableModalComponent } from "../check-device-available-modal/check-device-available-modal.component";

@Component({
	selector: "app-add-device-form-modal",
	templateUrl: "./add-device-form-modal.component.html",
	styleUrls: ["./add-device-form-modal.component.scss"]
})
export class AddDeviceFormModalComponent extends BaseComponent implements OnInit {
	isProcessing = false;
	isExpenseExceedPrice = false;
	devicesOption = this.data.devicesOption.map(item =>
		AutoCompleteOption.mapData<DeviceViewModel>(item, ["id"], ["value"])
	);
	addDeivceModalFormControl: FormGroup<AddDeivceModalForm>;
	isCreateMode = this.data.isCreateMode;
	isEditMode = this.data.isEditMode;
	isViewMode = this.data.isViewMode;
	rowData = this.data.rowData;
	isLoading = false;
	numberToCurrency = numberToCurrency;
	formatToThaiDate = formatToThaiDate;

	constructor(
		private fb: FormBuilder, // new add
		private utilityService: UtilityService,
		private matDialogRef: MatDialogRef<AddDeviceFormModalComponent>,
		private requisitionWrapperService: RequisitionWrapperService,
		private matDialog: MatDialog,

		@Inject(MAT_DIALOG_DATA)
		public data: {
			devicesOption: DeviceViewModel[];
			isCreateMode: boolean;
			isEditMode: boolean;
			isViewMode: boolean;
			rowData: any;
			patientData: IPatient;
		}
	) {
		super();
	}
	ngOnInit() {
		this.addDeivceModalFormControl = this.fb.group<AddDeivceModalForm>(new AddDeivceModalForm());
		if (!this.isCreateMode) this.initValue();
		this.handleChangeSelectedDevice();
		this.handleValidatePrice();
	}

	initValue() {
		this.addDeivceModalFormControl.patchValue(AddDeivceModalFormModel.mapFromViewModel(this.rowData));
	}

	handleChangeSelectedDevice() {
		this.addDeivceModalFormControl.controls.device_id.valueChanges.subscribe((value: any) => {
			const { device_name, device_amount, period_use, device_code } = this.addDeivceModalFormControl.controls;
			const findDeviceData = this.devicesOption.find((e: any) => e.id === value);
			if (findDeviceData) {
				device_name.patchValue(`${findDeviceData.data.code} - ${findDeviceData.data.name}`);
				device_code.patchValue(findDeviceData.data.code);
				device_amount.patchValue(findDeviceData.data.amount);
				period_use.patchValue(findDeviceData.data.withdrawal_cycle);
			}
		});
	}

	handleValidatePrice() {
		this.addDeivceModalFormControl.controls.expense_account.valueChanges.subscribe((value: any) => {
			const { device_amount } = this.addDeivceModalFormControl.controls;
			if (value && device_amount.value) {
				if (value > device_amount.value) {
					this.isExpenseExceedPrice = true;
				} else {
					this.isExpenseExceedPrice = false;
				}
			} else {
				this.isExpenseExceedPrice = false;
			}
		});

		this.addDeivceModalFormControl.controls.device_amount.valueChanges.subscribe((value: any) => {
			const { expense_account } = this.addDeivceModalFormControl.controls;
			if (value && expense_account.value) {
				if (expense_account.value > value) {
					this.isExpenseExceedPrice = true;
				} else {
					this.isExpenseExceedPrice = false;
				}
			} else {
				this.isExpenseExceedPrice = false;
			}
		});
	}

	onClickAddDeviceData() {
		this.addDeivceModalFormControl.markAllAsTouched();
		if (this.addDeivceModalFormControl.invalid) {
			this.utilityService.displayErrorSnackbarWithMessage("กรุณากรอกข้อมูลให้ครบถ้วน");
			return;
		}

		if (this.isExpenseExceedPrice) {
			this.utilityService.displayErrorSnackbarWithMessage("จำนวนเงินที่เบิกได้ต้องไม่เกินราคาที่กำหนดจากกรมบัญชีกลาง");
			return;
		}

		// TODO: call API recheck /v1/requisition/check/device/:patient_code
		const patientCode = this.data.patientData.code || "";
		const payloadForCheck = CheckDevicePayload.mapFromFormModel(
			this.addDeivceModalFormControl.getRawValue() as AddDeivceModalFormModel
		);
		this.requisitionWrapperService
			.checkRequisitionDevice(patientCode, payloadForCheck)
			.pipe(this.pickFirstOrUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: response => {
					console.log("checkRequisitionDevice response >>>", response);
					if (response.withdraw_device) {
						const payload = AddDeviceModalPayload.mapFromFormModel(
							this.addDeivceModalFormControl.getRawValue() as AddDeivceModalFormModel
						);

						this.matDialogRef.close({ data: payload, isEditMode: this.isEditMode });
					} else {
						// console.log("checkRequisitionDevice response >>>", response);
						this.openConfirmDeviceModal(response.device_latest_use_date, response.device_available_date);
					}
				},
				error: err => {
					console.log("err=>", err);
					return this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	openConfirmDeviceModal(deviceLast: string, deviceNext: string) {
		const dialogRef = this.matDialog.open(CheckDeviceAvailableModalComponent, {
			width: MODAL_WIDTH_XS,
			autoFocus: false,
			data: {
				employeeName: this.data.patientData.name,
				deviceName: this.addDeivceModalFormControl.controls.device_name.value,
				deviceLast: deviceLast,
				deviceNext: deviceNext
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					console.log("openConfirmDeviceModal response >>>", response);

					if (response.data) {
						// this.rightWithdrawnData = response.data;
						// this.calculateRightWithdrawn();
					} else {
						// this.matDialog.closeAll();
					}
				}
			});
	}

	onRemoveFromList() {
		this.matDialogRef.close({ isRemoveFromList: true });
	}
}
