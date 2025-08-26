import { switchMap } from "rxjs";
import { finalize } from "rxjs/operators";

import { CommonModule } from "@angular/common";
import { ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import {
	STORAGE_KEY_CURRENT_URL,
	STORAGE_KEY_FILTER,
	STORAGE_KEY_USER_PREFERENCES
} from "@shared/constants/storage-keys";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { DepartmentEntityEnum } from "@shared/enums/department-entity.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import {
	getLocalStorageItem,
	removeLocalStorageItems,
	removeSessionStorageItem,
	setLocalStorageItem
} from "@shared/functions/storage.functions";
import { getNameInitials } from "@shared/functions/utility.functions";
import { InstitutionSelectionForm } from "@shared/models/forms/institution-selection.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { LoggedInUserLocationPayload } from "@shared/models/payload/logged-in-user-location.payload";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { AppUserHttpService } from "@shared/services/local-services/http/app-user-http.service";
import { ClinicHttpService } from "@shared/services/local-services/http/clinic-http.service";
import { DepartmentHttpService } from "@shared/services/local-services/http/department-http.service";
import { HospitalHttpService } from "@shared/services/local-services/http/hospital-http.service";
import { NurseStationHttpService } from "@shared/services/local-services/http/nurse-station-http.service";
import { AppUserWrapperService } from "@shared/services/local-services/wrapper/app-user-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { SelectComponent } from "@ui/controls/select/select.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { TabComponent } from "@ui/tabs/tab/tab.component";
import { ITab } from "@ui/tabs/tab/tab.interfaces";

@Component({
	standalone: true,
	selector: "app-institution-selection",
	templateUrl: "./institution-selection.component.html",
	imports: [
		CommonModule,
		TranslocoModule,
		InputRadioComponent,
		CardComponent,
		LoaderContentComponent,
		ButtonComponent,
		IconComponent,
		AvatarComponent,
		TabComponent,
		FlagComponent,
		SelectComponent
	],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "userLogin" },
		AppUserWrapperService,
		NurseStationWrapperService,
		AppUserHttpService,
		DepartmentWrapperService,
		NurseStationHttpService,
		DepartmentHttpService,
		HospitalHttpService,
		ClinicHttpService
	],
	styleUrls: ["./institution-selection.component.scss"]
})
export class InstitutionSelectionComponent extends BaseComponent implements OnInit {
	@ViewChild("InstitutionLabelTemplate") private InstitutionLabelTemplate: TemplateRef<any>;
	@ViewChild("InstitutionListTemplate") private InstitutionListTemplate: TemplateRef<any>;
	@ViewChild("CompanyLabelTemplate") private CompanyLabelTemplate: TemplateRef<any>;

	isLoading = false;
	isLoggingOut = false;
	isSubmitting = false;
	loggedInLocationId: string;
	currentUser: AppUserViewModel;
	institutions: IRadio[] = [];
	departments: IRadio[] = [];
	nurseStations: IRadio[] = [];
	institutionSelectionForm: FormGroup<InstitutionSelectionForm>;
	scrollTimeout: NodeJS.Timeout;
	protected tabs: ITab[] = [];
	public selectedTabIndex = 0;
	currentCompanyDetail: any;
	public noPermissionFlag: boolean = false;
	public isDeptLoading = false;
	public isStationLoading = false;
	public queueCounterOptions: AutoCompleteOption<null>[] = [];

	constructor(
		private router: Router,
		private formBuilder: FormBuilder,
		private utilityService: UtilityService,
		private changeDetectorRef: ChangeDetectorRef,
		private masterDataService: MasterDataService,
		private companyWrapperService: CompanyWrapperService,
		private authenticationService: AuthenticationService,
		private nurseStationWrapperService: NurseStationWrapperService,
		private departmentWrapperService: DepartmentWrapperService
	) {
		super();
	}

	ngOnInit() {
		this.loggedInLocationId = JSON.parse(getLocalStorageItem("userPreferences") as string)?.idUlid;
		this.initForm();

		this.authenticationService.currentUser$.pipe(this.pickUntil()).subscribe(res => {
			if (Object.keys(res).length) {
				this.getCurrentUserDetails();
			}
		});
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.tabs = [
				{
					id: 0,
					labelTemplate: this.InstitutionLabelTemplate,
					contentTemplate: this.InstitutionListTemplate
				},
				{
					id: 1,
					labelTemplate: this.CompanyLabelTemplate,
					contentTemplate: this.InstitutionListTemplate
				}
			];
		}, TABLE_LOAD_DELAY);
	}

	private initForm() {
		this.institutionSelectionForm = this.formBuilder.group<InstitutionSelectionForm>(new InstitutionSelectionForm());
	}

	private getCurrentStaffId(): string[] {
		return this.currentUser?.isSuperAdmin ? [] : [this.currentUser?.staffIdUlid];
	}

	private getCurrentUserDetails() {
		this.isLoading = true;
		this.selectedTabIndex ? this.getCompanyDetail() : this.getInstitutionList();
	}

	getInstitutionList() {
		this.currentUser = this.authenticationService.currentUser;
		this.loggedInLocationId = this.loggedInLocationId || this.currentUser?.loginLocation?.idUlid;
		const pageConfig: ICommonFilters = {
			q: {
				filters: {
					staffIdUlids: this.getCurrentStaffId(),
					status: "1"
				},
				pageSize: 150
			}
		};
		this.companyWrapperService
			.getAllInstitutionForAutoComplete(pageConfig)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: institutionsList => {
					this.institutions = [];
					institutionsList.map(institution => {
						this.institutions.push({
							value: institution.id,
							description: institution.data.title,
							labelInitials: getNameInitials(institution.data.title),
							profilePicPath: institution.data.logoPath
						});
					});
					if (this.institutions.length === 1 && !this.noPermissionFlag) {
						this.institutionSelectionForm.controls.institution.setValue(this.institutions.at(0)?.value);
						this.onInstitutionSelected();
					}
					this.resetLoaderStatus();
				}
			});
	}

	private resetLoaderStatus() {
		this.isLoading = false;
		this.changeDetectorRef.detectChanges();
	}

	onInstitutionSelected() {
		this.noPermissionFlag = false;
		this.getDepartments();
	}

	getDepartments() {
		this.isDeptLoading = true;

		const departmentPageConfig: ICommonFilters = {
			q: {
				filters: {
					parentMsoIdUlid: this.institutionSelectionForm.controls.institution.value,
					staffIdUlids: this.getCurrentStaffId(),
					isActive: "1"
				},
				pageSize: 150
			}
		};
		this.departmentWrapperService
			.getDepartmentsForEntity(DepartmentEntityEnum.HOSPITAL, departmentPageConfig)
			.pipe(
				this.pickUntil(),
				finalize(() => (this.isDeptLoading = false))
			)
			.subscribe({
				next: response => {
					this.resetDepartmentSelection();
					response.items.forEach(department => {
						this.departments.push({
							value: department.idUlid,
							description: department.departmentName
						});
					});
					if (this.departments.length === 1) {
						this.institutionSelectionForm.controls.department.setValue(this.departments.at(0)?.value, {
							emitEvent: false
						});
						this.onDepartmentSelected();
					}
					this.scrollToBottom();
				}
			});
	}

	onDepartmentSelected() {
		if (!this.selectedTabIndex) this.getNurseStation();
		this.scrollToBottom();
	}

	getNurseStation() {
		this.isStationLoading = true;
		const nsPageConfig: ICommonFilters = {
			q: {
				pageSize: 150
			}
		};
		this.masterDataService
			.getMasterTypes(MasterDataEnum.FACILITY_RESOURCE_TYPES)
			.pipe(this.pickUntil())
			.pipe(
				switchMap(response => {
					const facilityResourceType = response.items.find(
						value => value.label === FacilityResourceTypesEnum.NURSE_STATION
					)?.idInt as number;
					nsPageConfig.q.filters = {
						department: this.institutionSelectionForm.controls.department.value as string,
						facilityResourceType,
						status: true,
						staffIdUlids: this.getCurrentStaffId()
					};
					return this.nurseStationWrapperService.getAllNurseStationForAutoComplete(nsPageConfig);
				})
			)
			.pipe(
				this.pickUntil(),
				finalize(() => (this.isStationLoading = false))
			)
			.subscribe({
				next: response => {
					this.resetNurseStationSelection();
					response.forEach(ns => {
						this.nurseStations.push({
							value: ns.id,
							description: ns.value as string,
							metaData: ns.data
						});
					});
					if (this.nurseStations.length === 1) {
						this.institutionSelectionForm.controls.nurseStation.setValue(this.nurseStations.at(0)?.value);
					}
					this.scrollToBottom();
				}
			});
	}

	onStationSelected(event: any) {
		const selectedStation = this.nurseStations.find(_s => _s.value === event);
		if (selectedStation?.metaData?.stationQueues) {
			this.queueCounterOptions = selectedStation?.metaData?.stationQueues.map(
				(queue: { id: any; servicePointNameEng: string; servicePointNameThai: string }) => ({
					id: queue.id,
					value: queue.servicePointNameEng,
					thaiValue: queue.servicePointNameThai,
					data: queue
				})
			);
		}
		this.scrollToBottom();
	}

	onServicePointSelected(event: any) {
		this.institutionSelectionForm.controls.stationQueueIdUlid.setValue(event?.data?.idUlid);
	}

	onSubmit() {
		const payload: LoggedInUserLocationPayload = {
			idUlid: this.loggedInLocationId,
			msoIdUlid: this.institutionSelectionForm.value.institution as string,
			msoDeptIdUlid: this.institutionSelectionForm.value.department as string,
			msoNurseStationIdUlid: this.institutionSelectionForm.value.nurseStation as string,
			queueSlot: this.institutionSelectionForm.value.queueSlot,
			stationQueueIdUlid: this.institutionSelectionForm.value.stationQueueIdUlid as string
		};

		if (this.selectedTabIndex) {
			payload.idUlid = null;
			payload.msoIdUlid = this.currentCompanyDetail.idUlid;
			(payload.msoDeptIdUlid = this.institutionSelectionForm.value.department as string),
				(payload.msoNurseStationIdUlid = null);
			payload.queueSlot = null;
			payload.stationQueueIdUlid = null;
		}

		this.isSubmitting = true;
		this.authenticationService
			.setLoggedInUserLocation(payload)
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(res => {
					this.loggedInLocationId = res.idUlid;
					return this.authenticationService.getUserPermissionBasedOnInstitution(payload.msoIdUlid);
				})
			)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					if (
						(response?.permissions && response?.permissions.length) ||
						this.authenticationService.currentUser.isSuperAdmin
					) {
						setLocalStorageItem(
							STORAGE_KEY_USER_PREFERENCES,
							JSON.stringify({ ...payload, idUlid: this.loggedInLocationId })
						);
						const currentUrl = getLocalStorageItem(STORAGE_KEY_CURRENT_URL);
						this.router.navigateByUrl(currentUrl || this.authenticationService.defaultURL).then();
					} else {
						this.noPermissionFlag = true;
						clearTimeout(this.scrollTimeout);
						this.scrollTimeout = setTimeout(() => {
							window.scrollTo({ left: 0, top: document.body.scrollHeight, behavior: "smooth" });
						}, 500);
					}
				},
				error: error => {
					this.utilityService.displayErrorSnackbar(error);
				}
			});
	}

	resetDepartmentSelection() {
		this.departments = [];
		this.institutionSelectionForm.controls.department.setValue(null);
		this.resetNurseStationSelection();
	}

	resetNurseStationSelection() {
		this.nurseStations = [];
		this.institutionSelectionForm.controls.nurseStation.setValue(null);
	}

	onLogout() {
		this.isLoggingOut = true;
		this.authenticationService
			.logoutUser()
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoggingOut = false;
					this.authenticationService.flushTokenAndUserInfo();
					removeSessionStorageItem(STORAGE_KEY_FILTER);
					removeLocalStorageItems([STORAGE_KEY_CURRENT_URL, STORAGE_KEY_USER_PREFERENCES]);
					this.router.navigate(["/login"]).then();
				})
			)
			.subscribe();
	}

	scrollToBottom() {
		clearTimeout(this.scrollTimeout);
		this.scrollTimeout = setTimeout(() => {
			window.scrollTo({ left: 0, top: document.body.scrollHeight, behavior: "smooth" });
		}, 0);
	}

	public tabChanged(event: number | string) {
		this.selectedTabIndex = +event;
		this.institutionSelectionForm.controls.institution.reset();
		this.institutionSelectionForm.controls.department.reset();
		this.institutionSelectionForm.controls.nurseStation.reset();
		this.noPermissionFlag = false;
		event ? this.getCompanyDetail() : this.getInstitutionList();
	}

	getCompanyDetail() {
		this.departmentWrapperService
			.getCompanyDetail()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: company => {
					this.institutions = [];
					if (company && company.length) this.currentCompanyDetail = company[0];

					this.institutions = [];
					this.institutions.push({
						value: this.currentCompanyDetail.idUlid,
						description: this.currentCompanyDetail.title,
						labelInitials: getNameInitials(this.currentCompanyDetail.title),
						profilePicPath: this.currentCompanyDetail.logoPath
					});

					if (this.institutions.length === 1 && !this.noPermissionFlag) {
						this.institutionSelectionForm.controls.institution.setValue(this.institutions.at(0)?.value);
						this.onInstitutionSelected();
					}
					this.resetLoaderStatus();
				}
			});
	}
}
