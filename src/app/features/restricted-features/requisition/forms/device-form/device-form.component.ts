import { Component, EventEmitter, Input, Output } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { MODAL_WIDTH_SM } from "@shared/constants/utility";
import { formatToThaiDate } from "@shared/functions/date.functions";
import { numberToCurrency } from "@shared/functions/utility.functions";

import { DeviceViewModel } from "../../../setting/core/models/views/device.view";
import { AddDeviceFormModalComponent } from "../../modals/add-device-form-modal/add-device-form-modal.component";

@Component({
	selector: "app-device-form",
	templateUrl: "./device-form.component.html",
	styleUrls: ["./device-form.component.scss"]
})
export class DeviceFormComponent extends BaseComponent {
	@Input() devicesList: any;
	@Input() devicesOption: DeviceViewModel[];
	@Input() isCreateMode: boolean;
	@Input() isViewMode: boolean;
	@Input() isEditMode: boolean;
	@Input() patientData: any;

	@Output() removeFromListEvent = new EventEmitter<number>();

	numberToCurrency = numberToCurrency;
	formatToThaiDate = formatToThaiDate;

	constructor(private matDialog: MatDialog) {
		super();
	}

	openAddEquipment(mode: string, rowData?: any, index: number = -1) {
		this.matDialog
			.open(AddDeviceFormModalComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_SM,
				data: {
					devicesOption: this.devicesOption,
					isCreateMode: mode === "create",
					isViewMode: mode === "view",
					isEditMode: mode === "edit",
					rowData,
					patientData: this.patientData
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const { data, isEditMode, isRemoveFromList } = response;
					if (data) {
						if (isEditMode) {
							if (index !== -1) this.devicesList[index] = { ...data, id: rowData?.id };
						} else {
							this.devicesList.push({ ...data });
						}
					}
					if (isRemoveFromList) {
						this.onRemoveFromListEvent(index);
					}
				}
			});
	}

	onRemoveFromListEvent(index: number) {
		this.removeFromListEvent.emit(index);
	}
}
