import { ChangeDetectorRef, Component, TemplateRef, ViewChild } from '@angular/core';
import { PageEvent } from '@angular/material/paginator';
import { ActivatedRoute, Router } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { DATE_PAYLOAD_FORMAT } from '@shared/constants/date-time';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { FilterEnum } from '@shared/enums/filter.enum';
import { getCurrentDateTime, isBeforeDay, removeEmptyOrNullFromObject } from '@shared/functions';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from '@shared/models/interfaces/computed/IFilter';
import { checkupProjectSetupViewModel } from '@shared/models/view/checkup-project-setup.view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { CheckupProjectSetupWrapperService } from '@shared/services/local-services/wrapper/checkup-project-setup-wrapper.service';
import { catchError, finalize, of, startWith, Subject, switchMap, tap } from 'rxjs';

@Component({
  selector: 'app-project-list',
  templateUrl: './project-list.component.html',
  styleUrl: './project-list.component.scss',
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "checkupProjectSetup" }]
})
export class ProjectListComponent extends BaseComponent {
  constructor(
    private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
    private router: Router,
    private route: ActivatedRoute,
    private projectSetupWrapperService: CheckupProjectSetupWrapperService,
    private utilityService : UtilityService,
    private cdr: ChangeDetectorRef,
  ){
    super();
		this.setFilterConfigSearch();
  }

	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
	@ViewChild("projectIdTemplate") projectIdTemplate!: TemplateRef<any>;
	@ViewChild("projectNameTemplate") projectNameTemplate!: TemplateRef<any>;
	@ViewChild("startDateTemplate") startDateTemplate!: TemplateRef<any>;
	@ViewChild("endDateTemplate") endDateTemplate!: TemplateRef<any>;



  public _pageConfig: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
    search_in: "projectName",
    search_text: ""
	};

	public filterConfigSearch: Array<IFilterConfig> = [];
	public columns: any[] = [];
	public _triggerSearch$: Subject<void> = new Subject();
  public isLoading: boolean = false;
  public projectList: checkupProjectSetupViewModel[] = [];
  public totalItems: number = 0;
  public todayDate = getCurrentDateTime(DATE_PAYLOAD_FORMAT);

  get pageNumber(): number {
		return (this._pageConfig.page_no as number) || 1;
	}

  ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
      this.setTableConfig();
      this.loadList();
		}, TABLE_LOAD_DELAY);
	}

  public pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this._pageConfig, data);
    this._triggerSearch$.next();
	}

  public formatFilterParams(filterData: IFilterData): void {
		this._pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();

		return removeEmptyOrNullFromObject(this._pageConfig);
	}

  public handleFiltersSearch(filterData: IFilterData){
    this.handlePageOnFiltersChangeV2(this._pageConfig);
		this.formatFilterParams(filterData);
		this._triggerSearch$.next();
  }

  public routeToCreateProject(){
    this.router.navigate([`${MAIN_MENU_ROUTES.checkUp}/${SUB_MENU_ROUTES.projectSetup}/create-project`]);
  }

  public editProject(id: number){
    this.router.navigate([`${MAIN_MENU_ROUTES.checkUp}/${SUB_MENU_ROUTES.projectSetup}/edit-project/${id}`]);
  }

  public loadList(){
    this._triggerSearch$
    .pipe(
      this.pickUntil(),
      startWith(true),
      tap(() => {
          this.isLoading = true;
      }),
      switchMap(() => 
        this.projectSetupWrapperService.getProjectList(this._pageConfig).pipe(
          this.pickFirstOrUntil(),
          catchError(err => {
            if (err.error?.data) {
              this.utilityService.displayErrorSnackbarWithMessage(err.error?.data);
            } else {
              console.log(err);
            }

            return of({
              content: [],
              total_elements: 0
            });
          }),
          finalize(() => {
            this.isLoading = false;
						this.cdr.markForCheck();
          })
        )
      )
    )
    .subscribe({
      next: response => {
        this.projectList = response.content ?? [];
        this.totalItems = response.total_elements ?? 0;
      }
    });
  }

  private setTableConfig(): void {
    this.columns = [
      {
				columnLabel: this.translocoService.selectTranslate("project_id", {}, "checkupProjectSetup"),
				valueFieldPath: ["project_id"],
				fieldId: "project_id",
				width: "15%",
				hide: false,
				show: true,
        class: (rowData: any, colDef: any): string => {
          return isBeforeDay(this.todayDate, rowData?.project_end_date) ? '!text-muted': '';
        },
			},
      {
				columnLabel: this.translocoService.selectTranslate("project_name", {}, "checkupProjectSetup"),
				valueFieldPath: ["project_name"],
				fieldId: "project_name",
				width: "60%",
				hide: false,
				show: true,
        class: (rowData: any, colDef: any): string => {
          return isBeforeDay(this.todayDate, rowData?.project_end_date) ? '!text-muted': '';
        },
			},
      {
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "checkupProjectSetup"),
				valueFieldPath: ["project_start_date_formatted"],
				fieldId: "start_date",
				width: "15%",
				hide: false,
				show: true,
        class: (rowData: any, colDef: any): string => {
          return isBeforeDay(this.todayDate, rowData?.project_end_date) ? '!text-muted': '';
        },
			},
      {
				columnLabel: this.translocoService.selectTranslate("end_date", {}, "checkupProjectSetup"),
				valueFieldPath: ["project_end_date_formatted"],
				fieldId: "end_date",
				width: "15%",
				hide: false,
				show: true,
        class: (rowData: any, colDef: any): string => {
          return isBeforeDay(this.todayDate, rowData?.project_end_date) ? '!text-muted': '';
        },
			},
      {
				columnLabel: this.translocoService.selectTranslate("action", {}, "checkupProjectSetup"),
				valueFieldPath: null,
				fieldId: "action",
				width: "10%",
				hide: false,
				show: true,
        cellTemplate: this.actionTemplate
			},
    ]
  }


  public setFilterConfigSearch() {
    this.filterConfigSearch = [
      {
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: false,
					showCheckbox: false,
          placeholder$: this.translocoService.selectTranslate("search_project_name", {}, "checkupProjectSetup"),
	        hasPlaceholder: true,
					items: [],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
    ];
  }

  private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("project_setup", {}, "checkupProjectSetup"),
			items: [
				{
					label: this.translocoService.selectTranslate("check_up", {}, "checkupProjectSetup"),
					url: `/${MAIN_MENU_ROUTES.checkUp}`
				},
				{
					label: this.translocoService.selectTranslate("project_setup", {}, "checkupProjectSetup"),
					url: `/${MAIN_MENU_ROUTES.checkUp}/${SUB_MENU_ROUTES.projectSetup}`
				}
			]
		});
	}
}
