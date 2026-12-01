import { Component, OnInit, EventEmitter, Output } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { HealthCareWrapperService } from "../../core/services/wrapper/health-care-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { distinctUntilChanged, forkJoin, of } from "rxjs";
import { HealthTeamForm, HealthTeamFormModel } from "../../core/models/forms/health-team.form";
import { IHealthTeam } from "../../core/interfaces/http/ITeam";
import { IDropdownItemDivision } from "../../../setting/core/interfaces/http/IDropdownItem";
import { FilePondOptions } from "filepond";
import { MAX_UPLOAD_SIZE, MODAL_WIDTH } from "@shared/constants/utility";
import { uploadApiUrl } from "../../core/master-data";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";
import { catchError, finalize } from "rxjs";
import { MatDialog } from "@angular/material/dialog";
import { EmployeeSearchModalComponent } from "../../modals/employee-search-modal/employee-search-modal.component";
import { IHealthTeamEmployee, IHealthTeamEmployeeUser } from "../../core/interfaces/http/IHealthTeam";

@Component({
	selector: "app-health-team-info",
	templateUrl: "./health-team-info.component.html",
	styleUrls: ["./health-team-info.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class HealthTeamInfoComponent extends BaseComponent implements OnInit {

	@Output() fileAdded = new EventEmitter<any>();
	@Output() fileRemoved = new EventEmitter<any>();

	isLoading = false;
	columns: any = [];

	formGroupHealthTeam: FormGroup<HealthTeamForm>;

	isEdit: boolean = false;
	teamId: string | number | null;

	teamUserInfo: IHealthTeamEmployeeUser[] = [];
	divisionOptions: AutoCompleteOption<IDropdownItemDivision>[] = [];
	departmentList: any = [];
	divisionValue: any;

	isDepartmentDisabled: boolean = true;
	isDivisionDisabled: boolean = true;

	pondOptions: FilePondOptions;
	selectedFile: File | null = null;
	uploadApiUrl = uploadApiUrl;
	imageUrl: string = "";
	imageId: number | null = null;
	deletePictureValue: boolean = false;

	isFirstRender: boolean = true;

	constructor(
		private fb: FormBuilder,
		private router: Router,
		private healthCareWrapperService: HealthCareWrapperService,
		private route: ActivatedRoute,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private http: BaseGatewayHttpService,
		private matDialog: MatDialog
	) {
		super();
	}

	ngOnInit() {
		this.handleParams();
		this.handleRouteData();
		this.setTableConfig();
		this.formGroupHealthTeam = this.fb.group<HealthTeamForm>(new HealthTeamForm());
		this.onChangedDepartment();
		this.onChangedDivision();
		this.getData();
	}

	onChangedDepartment() {
		this.formGroupHealthTeam.controls.department_id.valueChanges.pipe(distinctUntilChanged()).subscribe(value => {
			if (!this.formGroupHealthTeam.controls.department_id.getRawValue()) {
				this.formGroupHealthTeam.controls.department_id.setValue(null);
				this.formGroupHealthTeam.controls.division_id.setValue(null);
				this.isDivisionDisabled = true;
				return;
			}

			if (!this.formGroupHealthTeam.controls.division_id.getRawValue()) {
				if (!this.isFirstRender) {
					this.isDivisionDisabled = false;
					this.getDivisionList(value!);
				} else {
					this.isFirstRender = false;
					this.getDivisionList(value!, "getDivisionListFirstRender");
				}
			} else {
				if (!this.isFirstRender) {
					this.getDivisionList(value!);
				}
			}
		});
	}

	onChangedDivision() {
		this.formGroupHealthTeam.controls.division_id.valueChanges.pipe(distinctUntilChanged()).subscribe(value => {
			this.divisionValue = this.divisionOptions.find(i => i.id === value)?.value;
		});
	}

	getData() {
		const getDepartment = this.healthCareWrapperService.getDepartment();
		const getDivisionList = this.healthCareWrapperService.getDivisionList();

		forkJoin([getDepartment, getDivisionList])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: ([departmentList, divisionList]) => {
					this.departmentList = departmentList;
					this.divisionOptions = divisionList;
					this.getEmployeeInfo();
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
				}
			});
	}

	getEmployeeInfo() {
		if (this.teamId) {
			this.healthCareWrapperService
				.getTeamDetail(this.teamId)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: response => {
						this.formGroupHealthTeam.patchValue(HealthTeamFormModel.mapFromViewModel(response.items as IHealthTeam));

						this.imageUrl = response.items?.picture;
						this.teamUserInfo = response.items?.user;
						this.divisionValue = response.items?.division;

						if (this.isEdit && this.teamUserInfo.length !== 0) {
							this.isDivisionDisabled = true;
							this.isDepartmentDisabled = true;
						} else {
							this.isDivisionDisabled = false;
							this.isDepartmentDisabled = false;
						}
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		} else {
			this.isDepartmentDisabled = false;
			this.isDivisionDisabled = true;
		}
	}

	getDivisionList(divisionNumber: string | number = "", type: string = "") {
		this.isDivisionDisabled = true;
		this.healthCareWrapperService
			.getDivisionList(divisionNumber)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isDivisionDisabled = false))
			)
			.subscribe({
				next: response => {
					if (type !== "getDivisionListFirstRender") {
						this.formGroupHealthTeam.controls.division_id.setValue(null);
					}
					this.divisionOptions = response;
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
				}
			});
	}

	handleRouteData() {
		this.isEdit = this.route.snapshot.data["isEdit"];
	}

	handleParams() {
		this.teamId = this.route.snapshot.paramMap.get("teamId") || null;
	}

	handleClickBack() {
		this.router.navigate(["/health-promotion/health-team"]);
	}

	handleClickSave() {
		this.formGroupHealthTeam.markAllAsTouched();

		if (this.formGroupHealthTeam.invalid) {
      const message = this.translocoService.translate("fill_details_completely", {}, "healthPromotion");
      this.utilityService.displayErrorSnackbarWithMessage(message);
			return;
		}

		this.isLoading = true;

		let payload: any = {
			team_name: this.formGroupHealthTeam.value?.team_name,
			picture: this.formGroupHealthTeam.value?.picture,
			slogan: this.formGroupHealthTeam.value?.slogan,
			department_id: this.formGroupHealthTeam.value?.department_id,
			division_id: this.formGroupHealthTeam.value?.division_id,
			user_id: this.teamUserInfo.map(i => {
				return i.id;
			}),
			total: 0
		};

		payload = {
			...payload,
			is_edit_picture: this.imageId && this.isEdit ? true : false,
			picture: this.imageId ? this.imageId : 0,
			delete_picture: this.deletePictureValue
		};

		if (this.isEdit) {
			this.healthCareWrapperService
				.editTeam(payload, this.teamId)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: () => {
            const message = this.translocoService.translate("team_updated_successfully", {}, "healthPromotion");
            this.utilityService.showSnackBarCloseLabel(message);
            this.handleClickBack();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		} else {
			this.healthCareWrapperService
				.addTeam(payload)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => (this.isLoading = false))
				)
				.subscribe({
					next: () => {
            const message = this.translocoService.translate("team_added_successfully", {}, "healthPromotion");
            this.utilityService.showSnackBarCloseLabel(message);
            this.handleClickBack();
					},
					error: err => {
						this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
					}
				});
		}
	}

	openEmployeeSearchModal() {
		const dialogRef = this.matDialog.open(EmployeeSearchModalComponent, {
			width: MODAL_WIDTH,
			autoFocus: false,
			data: {
				teamUserInfo: this.teamUserInfo,
				divisionValue: this.divisionValue
			}
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						if (response.newEmployee) {
							const newEmployee = response.newEmployee.map((i: IHealthTeamEmployee) => {
								return {
									department: i.department,
									division: i.division,
									name: i.name,
									healthy_score: i.healthy_score,
									id: i.id
								};
							});
							this.teamUserInfo.push(...newEmployee);
							this.teamUserInfo = [...this.teamUserInfo];
						}
					}
				}
			});
	}

	openConfirmDeleteDialog(row: any) {
		this.teamUserInfo = this.teamUserInfo.filter((i: IHealthTeamEmployee) => i.id !== row.id);
		this.formGroupHealthTeam.controls.user.setValue(this.teamUserInfo);

		if (this.teamUserInfo.length === 0) {
			this.isDepartmentDisabled = false;
			this.isDivisionDisabled = true;
			this.formGroupHealthTeam.controls.division_id.setValue(null);
		}
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Number", {}, "healthPromotion"),
				valueFieldPath: ["index"],
				fieldId: "index",
				width: "100px"
			},
			{
				columnLabel: this.translocoService.selectTranslate("department", {}, "healthPromotion"),
				valueFieldPath: ["department"],
				fieldId: "department"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Departments", {}, "healthPromotion"),
				valueFieldPath: ["division"],
				fieldId: "division"
			},
			{
				columnLabel: this.translocoService.selectTranslate("employee_name", {}, "healthPromotion"),
				valueFieldPath: ["name"],
				fieldId: "name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("healthy_score", {}, "healthPromotion"),
				valueFieldPath: ["healthy_score"],
				fieldId: "healthy_score"
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action"
			}
		];
	}

	// NOTE: function for file upload
	initializeFilePond() {
		const filePondDefaultOptions: FilePondOptions = {
			allowMultiple: false,
			allowFilePoster: true,
			maxFileSize: MAX_UPLOAD_SIZE,
			credits: false
		};

		let serverResponse: any;
		filePondDefaultOptions.labelFileProcessingError = () => {
			let errorMessage = "";
			if (serverResponse) {
				errorMessage = this.utilityService.getFirstError(serverResponse)?.message || "";
			}
			return errorMessage;
		};

		this.pondOptions = filePondDefaultOptions;
	}

	fileAddedHandler(event: any) {
		this.selectedFile = event.file as File;
		this.uploadFile(this.selectedFile);
	}

	uploadFile(formData: File) {
		this.http
			.postFileV2<any>(uploadApiUrl, { import: formData })
			.pipe(
				catchError(error => {
					console.error("Error uploading file:", error);
					throw error;
				})
			)
			.subscribe({
				next: response => {
					const image_id = response.data.image_id;

					this.formGroupHealthTeam.controls.picture.setValue(image_id);
					this.fileAdded.emit({ picture: image_id, delete_picture: false });

					this.imageId = image_id;
					this.deletePictureValue = false;
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.message);
				}
			});
	}

	fileRemoveHandler(event: any) {
		this.formGroupHealthTeam.controls.picture.setValue(null);
		this.imageId = 0;
		this.deletePictureValue = true;
	}
}
