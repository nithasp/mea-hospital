import { CalendarEvent } from "angular-calendar";
import { EMPTY } from "rxjs";

import { Component, Inject, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import {
	addDurationWIthFormat,
	formatDateTime,
	formatLocalDateTime,
	getDifferenceBetweenTwoDateTime,
	getDifferenceBetweenTwoDates
} from "@shared/functions/date.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonORFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IOrRoom } from "@shared/models/interfaces/http/IOrRoom";
import { BuildingWrapperService } from "@shared/services/local-services/wrapper/building-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { Room } from "@ui/schedule-calendar/model/schedule-calendar.model";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-room-view-dialog",
	templateUrl: "./room-view-dialog.component.html",
	styleUrls: ["./room-view-dialog.component.scss"]
})
export class RoomViewDialogComponent extends BaseComponent {
	@ViewChild("roomDropDown") roomDropDown: SelectComponent;

	public isPopoverOpen: boolean = false;
	public buildingTitle: string;
	public hospitalTitle: string;
	public roomFormControl: FormControl<number[]> = new FormControl();
	public buildingFormControl: FormControl<string | null> = new FormControl();
	public hospitalFormControl: FormControl<string | null> = new FormControl();
	public selectedRooms: Room[] = [];
	public selectedRoomObj: Room;
	public newEvents: CalendarEvent[] = [];
	public hospitalReset: boolean = false;

	public roomPageConfig: ICommonORFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "room_name"
	};

	public statusMapping = {
		pending: "yellow",
		scheduled: "primary",
		completed: "cyan",
		cancelled: "error"
	};

	pageConfig: ICommonFilters = {
		q: { filters: {}, searches: {}, pageSize: DEFAULT_PAGE_SIZE },
		page: 1
	};

	constructor(
		private opdWrapperService: OpdWrapperService,
		private hospitalWrapperService: HospitalWrapperService,
		private buildingWrapperService: BuildingWrapperService,
		private matDialogRef: MatDialogRef<RoomViewDialogComponent>,
		@Inject(MAT_DIALOG_DATA) public data: any
	) {
		super();
	}

	loadBuildings = (pageConfig: ICommonFilters, search: string) => {
		if (this.hospitalFormControl.value) {
			if (this.pageConfig.q.filters) {
				this.pageConfig.q.filters = {
					parentMsoIdUlid: this.hospitalFormControl?.value as string
				};
			}

			return this.buildingWrapperService.getBuildingsForAutoComplete(
				this.hospitalFormControl.value as string,
				this.pageConfig
			);
		} else {
			return EMPTY;
		}
	};

	public getRoomsAPI = (pageConfig: ICommonORFiltersV2) => {
		return this.opdWrapperService.getORRoomList(pageConfig);
	};

	public onSubmitRoom() {
		this.matDialogRef.close({
			building: this.buildingFormControl.value,
			building_name: this.buildingTitle,
			hospital: this.hospitalFormControl.value,
			hospital_name: this.hospitalTitle,
			preferred_date: this.data.orRequestData.preferred_date,
			preferred_time: this.data.orRequestData.preferred_time,
			approx_time: this.data.orRequestData.approx_duration,
			selected_rooms: this.roomFormControl.value,
			room_id: this.selectedRoomObj?.id,
			selectedRoomObj: this.selectedRoomObj
		});
	}

	public setNewEvent() {
		this.roomFormControl.setValue(this.data.orRequestData?.selected_rooms ?? []);

		this.hospitalFormControl.setValue(this.data.orRequestData?.hospital_uuid);
		this.hospitalTitle = this.data.orRequestData?.hospital_name;

		if (this.data.orRequestData?.hospital_uuid) this.hospitalReset = !this.hospitalReset;

		this.buildingTitle = this.data.orRequestData?.building_name;

		// isReset resets the formControl so a temp. fix
		setTimeout(() => {
			this.buildingFormControl.setValue(this.data.orRequestData?.building_uuid);
		}, 200);

		let newEvent: CalendarEvent;
		if (this.data.preferredDate) {
			const startDateTime = this.data.preferredDate + " " + this.data.preferredTime;
			newEvent = {
				title: this.data.orRequestData.operation,
				start: new Date(startDateTime),
				draggable: true,
				resizable: {
					beforeStart: true,
					afterEnd: true
				},
				meta: {
					status: "scheduling",
					room: this.data.selectedRoomObj
				}
			};

			if (this.data.orRequestData?.approx_duration) {
				const [durationHour, durationMin] = this.data.orRequestData.approx_duration.split(":").map(Number);
				let endDateTime = addDurationWIthFormat(startDateTime, durationHour, "hour");

        newEvent.end = new Date(addDurationWIthFormat(endDateTime, durationMin, "minute").slice(0,-1));
			}

			this.newEvents.push(newEvent);
		}
	}

	public onOpenHospitalBuildingPopover() {
		this.isPopoverOpen = true;
	}

	public onHospitalSelectionChanged(event: any) {
		this.hospitalReset = !this.hospitalReset;
		this.hospitalTitle = event.value;
		this.buildingTitle = "";
	}

	public onBuildingSelectionChanged(event: any) {
		this.buildingTitle = event.value;
	}

	public cancelPopup() {
		this.isPopoverOpen = false;
	}

	hospitalsDropdown = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

	public clearSelection() {
		this.buildingFormControl.setValue(null);
		this.hospitalFormControl.setValue(null);
		this.hospitalTitle = "";
		this.buildingTitle = "";
	}

	public roomSelectionChanged(selectedData: Array<AutoCompleteOption<IOrRoom>> | AutoCompleteOption<IOrRoom>) {
		if (Array.isArray(selectedData)) {
			this.selectedRooms = selectedData.map(row => ({ id: row.id, name: row.value as string }));
		}
	}

	public handleNewEvent(event: CalendarEvent) {
		const startDate = formatDateTime(event.start, "YYYY-MM-DD");
		const startDateTime = formatLocalDateTime(event.start, "YYYY-MM-DD HH:mm");
		const endDateTime = formatLocalDateTime(event.end ?? event.start, "YYYY-MM-DD HH:mm");
		const startTime = formatDateTime(event.start, "HH:mm");

		const minDiff = getDifferenceBetweenTwoDateTime(endDateTime, startDateTime, "m");

		const hours = Math.floor(minDiff / 60);
		const minutes = minDiff % 60;

		const formattedDiff = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;

		this.data.orRequestData.preferred_date = startDate;
		this.data.orRequestData.preferred_time = startTime;
		this.data.orRequestData.approx_duration = formattedDiff;
		this.selectedRoomObj = event.meta.room;

    this.newEvents = [event];
	}
}
