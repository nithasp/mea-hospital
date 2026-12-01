import { finalize, of } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { UploadDocumentEnum } from "@shared/enums/upload-file.enum";
import {
	OperationDetailSurgeonNoteForm,
	OperationDetailSurgeonNoteIntraForm,
	OperationDetailSurgeonNotePostForm,
	OperationItemSurgeonNoteForm
} from "@shared/models/forms/operation-surgeon-note.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { ITab } from "@ui/tabs/tab/tab.interfaces";
import { formatLocalDateTime } from "@shared/functions/date.functions";

@Component({
	selector: "app-surgeon-note",
	templateUrl: "./surgeon-note.component.html",
	styleUrls: ["./surgeon-note.component.scss"]
})
export class SurgeonNoteComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("intraOperationTemplate") private _intraOperationTemplateRef: TemplateRef<any>;
	@ViewChild("preOperationTemplate") private _preOperationTemplateRef: TemplateRef<any>;
	@ViewChild("postOperationTemplate") private _postOperationTemplateRef: TemplateRef<any>;

	public preOperationTemplateRef: TemplateRef<any>;
	public intraOperationTemplateRef: TemplateRef<any>;
	public postOperationTemplateRef: TemplateRef<any>;

	public uploadDocumentEnum = UploadDocumentEnum;
	public isDuplicateCreate: boolean = true;
	public baseInfoFormControl: FormGroup<OperationItemSurgeonNoteForm>;
	public detailInfoFormControl: FormGroup<OperationDetailSurgeonNoteForm>;
	public detailIntraFormControl: FormGroup<OperationDetailSurgeonNoteIntraForm>;
	public detailPostFormControl: FormGroup<OperationDetailSurgeonNotePostForm>;

	public requestId: number;
	public id: number | null = null;
	public intraId: number | null = null;
	public postId: number | null = null;
	protected tabs: ITab[] = [];
	isLoading = true;
	public preUpdateAt: any;
	public intraUpdateAt: any;
	public postUpdateAt: any;
	public intakeDefaultValue: number | null = null;
	public intakeOptionDefaultValue: any = [];
  public preUpdatedByName: string;
	public intraUpdatedByName: string;
	public postUpdatedByName: string;

	booleanData1 = [
		{
			value: true,
			label: "Yes",
			checked: false
		},
		{
			value: false,
			label: "No",
			checked: false
		}
	];
	public preFiles: any = [];
	public intraFiles: any = [];
	public postFiles: any = [];
	public complications: any = [];

	constructor(
		private fb: FormBuilder,
		private orPatientListWrapperService: ORPatientListWrapperService,
		private catalogWrapperService: SharedWrapperService,
		private utilityService: UtilityService,
		private cdr: ChangeDetectorRef,
		private activateRoute: ActivatedRoute
	) {
		super();
	}

	ngOnInit(): void {
		this.activateRoute.params.pipe(this.pickUntil()).subscribe((params: any) => {
			this.requestId = params.id;
		});

		this.initializeForm();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.updateTabs();
		}, TABLE_LOAD_DELAY);
	}

	updateTabs(): void {
		this.intraOperationTemplateRef = this._intraOperationTemplateRef;
		this.preOperationTemplateRef = this._preOperationTemplateRef;
		this.postOperationTemplateRef = this._postOperationTemplateRef;

		const tempTabs: ITab[] = [{ label$: of("Pre-op"), contentTemplate: this.preOperationTemplateRef }];
		tempTabs.push({ label$: of("Intra-op"), contentTemplate: this.intraOperationTemplateRef });
		tempTabs.push({ label$: of("Post-op"), contentTemplate: this.postOperationTemplateRef });

		this.tabs = tempTabs;
		this.cdr.detectChanges(); // Ensure the view is updated
	}

	private initializeForm(): void {
		this.orPatientListWrapperService
			.getUploadOrRequest(this.requestId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: (response: any) => {
					if (response.images_obj.length > 0) {
						response.images_obj.map((img: any) => {
							if (img.module === "surgeon") {
								if (img.type === "pre_op") this.preFiles.push(img);
								if (img.type === "intra_op") this.intraFiles.push(img);
								if (img.type === "post_op") this.postFiles.push(img);
							}
						});
					}
					this.baseInfoFormControl = this.fb.group({
						pre_files: new FormControl(this.preFiles),
						intra_files: new FormControl(this.intraFiles),
						post_files: new FormControl(this.postFiles)
					});
				},
				error: (err: any) => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});

		this.orPatientListWrapperService
			.getDetailNurseNotePreOp(this.requestId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					if (response.id) this.id = response.id;
					this.detailInfoFormControl = this.fb.group({
						or_request_id: new FormControl(+this.requestId),
						preop_care: new FormControl(response.preop_care),
						operative_plan: new FormControl(response.operative_plan)
					});

					this.preUpdateAt = response.updated_at ? formatLocalDateTime(response.updated_at, "DD-MM-YYYY, hh:mm a") : "";
          this.preUpdatedByName = response.updated_by_name;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});

		this.orPatientListWrapperService
			.getDetailNurseNoteIntraOp(this.requestId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					if (response.id) this.intraId = response.id;
					this.detailIntraFormControl = this.fb.group({
						or_request_id: new FormControl(+this.requestId),
						position: new FormControl(response.position),
						incision: new FormControl(response.incision),
						wound_type: new FormControl<string>(response.wound_type),
						procedures: new FormControl<string>(response.procedures),
						patho_note: new FormControl<string>(response.patho_note),
						findings: new FormControl<string>(response.findings),
						patho: new FormControl<boolean>(response.patho),
						operative_note: new FormControl<string>(response.operative_note)
					});

          this.intraUpdateAt = response.updated_at ? formatLocalDateTime(response.updated_at, "DD-MM-YYYY, hh:mm a") : "";
          this.intraUpdatedByName = response.updated_by_name;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});

		this.orPatientListWrapperService
			.getDetailNurseNotePostOp(this.requestId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					if (response.id) this.postId = response.id;
					this.detailPostFormControl = this.fb.group({
						or_request_id: new FormControl(+this.requestId),
						postop_diagnosis: new FormControl(response.postop_diagnosis),
						postop_note: new FormControl(response.postop_note),
						postop_care: new FormControl(response.postop_care),
						complications: new FormControl(null),
						surgeon_postop_complications: new FormControl([])
					});

					if (response.complications) {
						const complications = JSON.parse(response.complications);

						if (complications.length > 0) {
							complications.map((item: any) => {
								this.intakeDefaultValue = item.medical_code_parent_id;
								this.intakeOptionDefaultValue.push(+item.medical_code_child_id);
							});
						}
					}

          this.postUpdateAt = response.updated_at ? formatLocalDateTime(response.updated_at, "DD-MM-YYYY, hh:mm a") : "";
          this.postUpdatedByName = response.updated_by_name;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	onSave() {
		let payload: any[] = [];

		const upload = this.baseInfoFormControl.getRawValue();
		upload.intra_files.map((item: any) => payload.push(item.id));
		upload.pre_files.map((item: any) => payload.push(item.id));
		upload.post_files.map((item: any) => payload.push(item.id));

		this.orPatientListWrapperService
			.uploadMutipleOrRequest(
				this.requestId,
				Array.from(new Set(payload)).filter(item => item !== undefined)
			)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: (data: any) => {
					this.utilityService.showSnackBarCloseLabel("Upload Added Successfully");
					this.initializeForm();
				},
				error: (err: { error: { data: string | undefined } }) =>
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	onSaveForm() {
		if (this.complications.length > 0) {
			this.detailPostFormControl.controls.complications.setValue(JSON.stringify(this.complications));
		}
		if (!this.id) {
			this.orPatientListWrapperService
				.addNurseNotePreOp(this.detailInfoFormControl.value)
				.pipe(finalize(() => (this.isLoading = false)))
				.subscribe({
					next: data => {
						this.id = data.id;
						this.utilityService.showSnackBarCloseLabel("Pre-op Added Successfully");
						this.initializeForm();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		} else {
			this.orPatientListWrapperService
				.updateDetailNurseNotePreOp(+this.id, this.detailInfoFormControl.value)
				.pipe(finalize(() => (this.isLoading = false)))
				.subscribe({
					next: data => {
						this.utilityService.showSnackBarCloseLabel("Pre-op Updated Successfully");
						this.initializeForm();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		}

		if (!this.intraId) {
			this.orPatientListWrapperService
				.addDetailNurseNoteIntraOp(this.detailIntraFormControl.value)
				.pipe(finalize(() => (this.isLoading = false)))
				.subscribe({
					next: data => {
						this.intraId = data.id;
						this.utilityService.showSnackBarCloseLabel("Intra-op Added Successfully");
						this.initializeForm();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		} else {
			this.orPatientListWrapperService
				.updateDetailNurseNoteIntraOp(+this.intraId, this.detailIntraFormControl.value)
				.pipe(finalize(() => (this.isLoading = false)))
				.subscribe({
					next: data => {
						this.utilityService.showSnackBarCloseLabel("Intra-op Updated Successfully");
						this.initializeForm();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		}

		if (!this.postId) {
			this.orPatientListWrapperService
				.addDetailNurseNotePostOp(this.detailPostFormControl.value)
				.pipe(finalize(() => (this.isLoading = false)))
				.subscribe({
					next: data => {
						this.intraId = data.id;
						this.utilityService.showSnackBarCloseLabel("Post-op Added Successfully");
						this.initializeForm();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		} else {
			this.orPatientListWrapperService
				.updateDetailNurseNotePostOp(+this.postId, this.detailPostFormControl.value)
				.pipe(finalize(() => (this.isLoading = false)))
				.subscribe({
					next: data => {
						this.utilityService.showSnackBarCloseLabel("Post-op Updated Successfully");
						this.initializeForm();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		}
	}

	public intakeFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	public intakeFilterApi = (filter: ICommonFiltersV2 | any) => {
		return this.catalogWrapperService.getAuoCompleteMedicalCodeParentName(filter);
	};

	public intakeOptionFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	public intakeOptionFilterApi = (filter: ICommonFiltersV2 | any) => {
		return this.catalogWrapperService.getAuoCompleteMedicalCodeChildListName(filter);
	};

	public selectionChangedEvent(value: any) {
		this.complications = [];
		value.data.child.map((item: any) => {
			this.complications.push({ medical_code_parent_id: item.master_code_id, medical_code_child_id: item.id });
		});
		this.detailPostFormControl.controls.complications.setValue(value.data.child);
	}
}
