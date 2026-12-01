import { forkJoin } from "rxjs";

import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { OR_STATUS_ALERT_COLOR, OR_STATUS_CLASS } from "@shared/constants/or-request-status";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ORRequestStatusEnum } from "@shared/enums/or-request.enum";
import { formatDateTime } from "@shared/functions";
import { formatChipset } from "@shared/functions/utility.functions";
import { ORRequestForm } from "@shared/models/forms/or-request.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { ButtonComponent } from "@ui/button/button.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { Status } from "@ui/shared-resources/computed-types/status.type";

import { IsEmptyPipe } from "../../../pipes/is-empty.pipe";
import { UpdateAtInfoV2Component } from "../update-at-info-v2/update-at-info-v2.component";

@Component({
	selector: "app-or-accordion-list",
	standalone: true,
	templateUrl: "./or-accordion-list.component.html",
	styleUrls: ["./or-accordion-list.component.scss"],
	imports: [
		CommonModule,
		AccordionModule,
		ChipSetComponent,
		ButtonComponent,
		IconComponent,
		UpdateAtInfoV2Component,
		PopoverModule,
		IsEmptyPipe
	]
})
export class OrAccordionListComponent extends BaseComponent implements OnInit {
	@Input() orRequestForm: FormGroup<ORRequestForm>;
	@Input() isShowAppointment: boolean = false;
	// @Input() data: ORRequestViewModel;
	@Input() data: any;
	@Input() updatedInfo: any;
	@Input() isViewMode: boolean = false;
	@Input() DiagnosisData :any

	@Output() editClicked: EventEmitter<any> = new EventEmitter<any>();
	@Output() deleteClicked: EventEmitter<any> = new EventEmitter<any>();
	@Output() printClicked: EventEmitter<any> = new EventEmitter<any>();

	public isViewOnly: boolean = false;

	public statusForPriority: Map<string, Status> = new Map(
		Object.entries({
			Normal: "cyan",
			Urgent: "yellow",
			Emergency: "error"
		})
	);
	public iconForPriority: Map<string, string> = new Map(
		Object.entries({
			Normal: "priority-normal",
			Urgent: "priority-emergency",
			Emergency: "priority-emergency"
		})
	);

	public orStatusChipColor = OR_STATUS_ALERT_COLOR;
	public orStatusClass = OR_STATUS_CLASS;

	public isEnumLoading: boolean = false;
	public requestTypeData: IRadio[] = [];
	public priorityData: IRadio[] = [];
	public operationPriority: string;
	public ORRequestStatusEnum = ORRequestStatusEnum;

	constructor(private sharedWrapperService: SharedWrapperService, private activeRoute: ActivatedRoute) {
		super();
	}

	ngOnInit(): void {
		this.isViewOnly = this.activeRoute.snapshot.data["isViewOnly"] || this.isViewMode;
		this.getEnumData();
	}

	get requestingInfo() {
		return this.updatedInfo;
	}

	public formatKeyWords(row: any) {
		return formatChipset(row.room_ids ?? []);
	}

	public getChipDisplayCount(chipData: [] | any) {
		return chipData?.length ?? 1;
	}

	public getRoomNames(selectedRooms: any) {
		let roomNames = selectedRooms.map((room: any) => room?.room_info?.room_name ?? "-");
		return roomNames.join();
	}

	public getSurgeonNames(coSurgeons: any) {
		let anesthetistNames = coSurgeons.map((coSurgeon: any) => coSurgeon?.co_surgeon_name ?? "-");
		return anesthetistNames.join(", ");
	}

	public getAnesthetistNames(anesthetists: any) {
		let anesthetistNames = anesthetists.map((anesthetist: any) => anesthetist?.anesthetist_name ?? "-");
		return anesthetistNames.join();
	}

	public getAnesType(anesType: any) {
		let anesTypeName = anesType.map((anesType: any) => anesType.anes_type.anes_name);
		return anesTypeName.join(", ").toString();
	}

	public getEnumData() {
		this.isEnumLoading = true;
		const orRequestType: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.OR_REQUEST_TYPE };
		const orPriorityType: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.OR_PRIORITY_TYPE };
		const statusForPriority: Map<string, string> = new Map(
			Object.entries({
				Elective: "success",
				Urgent: "danger",
				Emergency: "error"
			})
		);
		forkJoin([
			this.sharedWrapperService.getEnumType(orRequestType),
			this.sharedWrapperService.getEnumType(orPriorityType)
		]).subscribe({
			next: ([orRequestType, orPriorityType]) => {
				this.priorityData = orPriorityType.map(({ value, id }) => {
					const label = value.toString();
					return { label: label, value: id, status: statusForPriority.get(label) };
				});
				this.requestTypeData = orRequestType.map(({ value, id }) => ({ label: value.toString(), value: id }));
				this.orRequestForm.controls.or_request_type.setValue(this.requestTypeData[0].value ?? "");
				// this.selectedORRequestType = this.requestTypeData[0].label ?? "";
				const defaultLabel = this.priorityData[0].label ?? "";
				this.operationPriority = this.getPriorityName(this.data.priority_status) ?? defaultLabel;
			},
			complete: () => (this.isEnumLoading = false)
		});
	}

	getPriorityName(typeId: number) {
		return this.priorityData.find(priority => priority.value === typeId)?.label;
	}

	public otherDiagnosis(diagnosisData: any): IChipSet[] {
		const otherDiagnosisChipSet =
			diagnosisData?.medical_code_child?.map((item: any) => {
				return {
					id: item.medical_code_child.id,
					value: this.formatMedicalCodeChild(item)
				};
			}) ?? [];

		return otherDiagnosisChipSet;
	}

	formatMedicalCodeParent(diagnosisData: any) {
		let parentCode = "";
		parentCode = diagnosisData?.medical_code_parent?.code_id;
		if (diagnosisData?.medical_code_parent?.code_name) {
			parentCode += ` - ${diagnosisData.medical_code_parent.code_name}`;
		}
		return parentCode;
	}

	formatMedicalCodeChild(diagnosisData: any) {
		let childCode = "";

		childCode = diagnosisData.medical_code_child.code_id;

		if (diagnosisData?.medical_code_child?.english_name) {
			childCode += ` - ${diagnosisData.medical_code_child.english_name}`;
		}

		return childCode;
	}

	getDiagnosisChip(diagnosisData: any) {
		const medCodes: string[] = [];

		if (diagnosisData?.medical_code_parent?.code_id) {
			medCodes.push(this.formatMedicalCodeParent(diagnosisData));
		}

		if (diagnosisData?.medical_code_child?.code_id) {
			medCodes.push(this.formatMedicalCodeChild(diagnosisData));
		}

		return medCodes.length ? medCodes.join(" : ") : "-";
	}

	public onEditORRequest(requestData: any) {
		this.editClicked.emit(this.orRequestForm.getRawValue());
	}
	public formattedDate(date: any, format: string) {
		return formatDateTime(date, format);
	}

	public onPrintORRequest(requestData: any) {
		this.printClicked.emit(this.orRequestForm.getRawValue());
	}
}
