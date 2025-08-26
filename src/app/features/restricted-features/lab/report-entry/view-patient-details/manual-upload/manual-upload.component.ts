import { Observable, switchMap } from "rxjs";

import { DialogRef } from "@angular/cdk/dialog";
import { Component, ElementRef, Inject, Input, OnInit, ViewChild } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { BaseComponent } from "@shared/components/base/base.component";
import { DATE_FORMAT } from "@shared/constants/date-time";
import { SeverityTypeEnum, StatusDetail } from "@shared/enums/lab-x-ray.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { PmdNoteTypeEnum } from "@shared/enums/pmd-type.enum";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { formatDateTime } from "@shared/functions/date.functions";
import { CommonNotePayload } from "@shared/models/payload/patient-data.payload";
import { CommonNoteView } from "@shared/models/view/nurse-note.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { LabAllHttpService } from "@shared/services/local-services/http/lab-all-http.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-manual-upload",
	templateUrl: "./manual-upload.component.html",
	styleUrls: ["./manual-upload.component.scss"]
})
export class ManualUploadComponent extends BaseComponent implements OnInit {
	@ViewChild("imageElement") imageElement: ElementRef;
	@Input() visitDetail: VisitViewModel;
	@Input() currentStaffType: string = OpdStaffType.NURSE;

	editNoteFlag = false;
	shortcutEnum = ShortcutEnum;
	opdStaffTypeEnum = OpdStaffType;
	nurseNoteDetails: CommonNoteView;
	itemList: any[] = [];
	selectedReport: any = null;

	nurseNoteTypeId: number;
	noteEditorControl!: FormControl;
	reportID: number | null = null;
	ReportForms!: FormGroup;
	reportId: any;
	orderHeader: any;
	selectControl: FormGroup<{
		type: FormControl<any>;
		value: FormControl<string | null>;
		options: FormArray<FormControl<unknown>>;
	}>;

	constructor(
		@Inject(MAT_DIALOG_DATA) public data: any,
		private fb: FormBuilder,
		private labService: LabAllHttpService,
		private dialogRef: DialogRef<ManualUploadComponent>,
		private utilityService: UtilityService,
		private opdWrapperService: OpdWrapperService,
		private masterDataService: MasterDataService
	) {
		super();
		this.data = data;
		this.noteEditorControl = new FormControl("");
	}

	uploadedImages: File[] = [];
	previewImages: string[] = [];
	selectedImageIndex: number | null = null;
	selectedImage: string | null = null;
	currentImageIndex: number = 0;

	zoomLevel = 1;
	magnifierSize = 200;
	magnifierTransform = "";
	showMagnifier = false;

	imageWidth: number = 523.97;
	imageHeight: number = 300;
	orderResult: any;

	isSaveLoading = false;
	imageIds: number[] = [];

	headerTitleMap: { [key: string]: string } = {
		itemId: "Item ID",
		invElement: "Inv. Element",
		result: "Result",
		unit: "Unit",
		normalRange: "Normal Range",
		comment: "Comment"
	};

	headerKeys: string[] = Object.keys(this.headerTitleMap);
	activeTab: string = "inLab";

	private severityStatusConfig: Record<SeverityTypeEnum, StatusDetail> = {
		[SeverityTypeEnum.Emergency]: { text: SeverityTypeEnum.Emergency, enumValue: StatusEnum.error },
		[SeverityTypeEnum.Normal]: { text: SeverityTypeEnum.Normal, enumValue: StatusEnum.active },
		[SeverityTypeEnum.Urgent]: { text: SeverityTypeEnum.Urgent, enumValue: StatusEnum.yellow }
	};

	protected readonly Array = Array;
	protected readonly formatDateTime = formatDateTime;
	protected readonly DATE_FORMAT = DATE_FORMAT;

	setActiveTab(tab: string, event?: Event): void {
		if (event) {
			event.preventDefault();
			event.stopPropagation();
		}
		this.activeTab = tab;
	}

	ngOnInit(): void {
		this.ReportForms = this.fb.group({
			items: this.fb.array([]),
			img_ids: new FormControl("")
		});

		if (this.data) {
			this.getReportDetails(this.data.examinationId, this.data.itemId, this.data.reportId);
			this.getNurseNote();
		}
	}

	handleImageIdsChange(imageIds: number[]) {
		this.ReportForms.patchValue({ img_ids: imageIds.join(",") });
	}

	getControl(name: string): any {
		return this.ReportForms.get(name);
	}

	get itemsFormArray(): FormArray {
		return this.ReportForms.get("items") as FormArray;
	}

	getReportDetails(examinationId: string, itemId: string, reportId: any): void {
		this.labService
			.getLabReportResults(examinationId, itemId)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.orderResult = response.data;
					const items = this.orderResult?.templates;
					if (items) {
						this.populateForm(items);
					} else {
						console.warn("class_item is not available");
					}
				},
				error: error => {
					console.error("Error fetching order result", error);
				}
			});
	}

	get itemControls() {
		return (this.ReportForms.get("items") as FormArray).controls;
	}

	populateForm(items: any[]): void {
		const itemsFGs = items.map(item => {
			let formGroup;

			switch (item.type) {
				case "choice":
					// Correct handling of the options for a 'choice' type
					formGroup = this.fb.group({
						id: [item.item_id],
						title: [item.item_name],
						mas_item_id: [item.mas_item_id],
						type: [item.type],
						unit: [""],
						value: [null],
						comment: [""],
						options: [item.options]
					});
					break;
				case "value":
					const lowRange = parseFloat(item.normal_range?.low).toFixed(2);
					const highRange = parseFloat(item.normal_range?.high).toFixed(2);
					const lowRangeCritical = parseFloat(item.critical_range?.low).toFixed(2);
					const highRangeCritical = parseFloat(item.critical_range?.high).toFixed(2);
					formGroup = this.fb.group({
						id: [item.item_id],
						mas_item_id: [item.mas_item_id],
						title: [item.item_name],
						type: [item.type],
						unit: [item.unit.unit_english || ""],
						normal_range: [`${lowRange} - ${highRange}` || ""],
						critical_range: [`${lowRangeCritical} - ${highRangeCritical}` || ""],
						value: [""],
						comment: [""]
					});
					break;
				default:
					formGroup = this.fb.group({
						id: [item.item_id],
						title: [item.item_name],
						mas_item_id: [item.mas_item_id],
						type: [item.type],
						unit: [""],
						normal_range: [""],
						critical_range: [""],
						value: [""],
						comment: [""]
					});
					break;
			}

			return formGroup;
		});

		const itemsFormArray = this.fb.array(itemsFGs);
		this.ReportForms.setControl("items", itemsFormArray);
	}

	get items(): FormArray {
		return this.ReportForms.get("items") as FormArray;
	}

	getSeverityStatusText(status: SeverityTypeEnum): string {
		return this.severityStatusConfig[status]?.text || "Unknown";
	}

	getSeverityStatusValue(status: SeverityTypeEnum): any {
		return this.severityStatusConfig[status]?.enumValue || StatusEnum.nothing;
	}

	save() {
		this.isSaveLoading = true;
		try {
			if (this.ReportForms.valid) {
				const formsValue = this.ReportForms.getRawValue();

				const payloads = formsValue.items.map(
					(item: {
						id: any;
						title: any;
						value: any;
						unit: any;
						normal_range: any;
						critical_range: any;
						mas_item_id: any;
						comment: any;
					}) => ({
						item_id: item.id,
						item_name: item.title,
						value: item.value,
						unit: item.unit,
						evaluation: "Normal",
						normal_range: item.normal_range,
						critical_range: item.critical_range,
						mas_item_id: item.mas_item_id,
						note: item.comment
					})
				);

				const results = {
					results: payloads,
					img_ids: [formsValue.img_ids],
					note: this.noteEditorControl.value,
					reported_by: this.orderResult.requester_name,
					approved_by: "",
					is_reprocess: false
				};

				// Now 'payloads' is an array of objects, each representing an item
				console.log("Payloads:", results);

				this.labService
					.postLabResult(this.data.examinationId, this.data.itemId, results)
					.pipe(this.pickFirstOrUntil())
					.subscribe({
						next: response => {
							this.utilityService.showSnackBarCloseLabel("Update successful!");
							this.closeDialog();
						},
						error: error => {
							this.utilityService.displayErrorSnackbar(error);
							this.closeDialog();
						}
					});
			}
		} catch (e) {
			console.error(e);
			this.utilityService.displayErrorSnackbar(e);
		}
		this.isSaveLoading = false;
	}

	closeDialog() {
		this.dialogRef.close();
	}

	getNurseNote() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.PMD_NOTE_TYPE)
			.pipe(
				switchMap(response => {
					const nurseType = response.items.find(item => item.label === PmdNoteTypeEnum.NURSE_NOTE)?.idInt;
					this.nurseNoteTypeId = nurseType as number;
					return this.opdWrapperService.getNotesByType(
						this.visitDetail?.patientIdUlid,
						this.visitDetail?.visitIdUlid,
						nurseType as number
					);
				})
			)
			.subscribe({
				next: response => {
					// Note: setting first index value as multiple support is given from backend, but it is not in UI
					this.nurseNoteDetails = response[0];
					if (this.nurseNoteDetails?.note) {
						this.noteEditorControl.setValue(this.nurseNoteDetails.note);
					}
					this.resetEditNoteFlag();
				},
				error: error => {
					this.utilityService.displayErrorSnackbar(error);
				}
			});
	}

	saveNurseNote(): Observable<CommonNoteView[]> {
		const nurseNotePayload = {
			note: this.noteEditorControl?.value as string,
			id: this.nurseNoteDetails?.id,
			attachments: [],
			noteType: this.nurseNoteTypeId
		} as CommonNotePayload;

		return this.opdWrapperService.addNote(
			this.visitDetail.patientIdUlid,
			this.visitDetail.visitIdUlid,
			nurseNotePayload
		);
	}

	onShortcutNoteClick(note: string) {
		const noteWithoutHtml = note.replace(/<[^>]*>/g, "");
		const existingNote = this.noteEditorControl?.getRawValue() || "";
		const shortcutNote = existingNote + (existingNote ? " " : "") + noteWithoutHtml;

		this.noteEditorControl?.setValue(shortcutNote);
		this.resetEditNoteFlag();
	}

	resetEditNoteFlag() {
		this.editNoteFlag = !this.editNoteFlag;
	}
}
