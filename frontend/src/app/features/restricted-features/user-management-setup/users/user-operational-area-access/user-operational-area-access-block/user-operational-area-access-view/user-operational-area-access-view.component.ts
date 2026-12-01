import { AfterViewInit, ChangeDetectorRef, Component, Input, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BaseComponent } from '@shared/components/base/base.component';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { TranslocoService } from "@jsverse/transloco";
import { AppUserWrapperService } from "@shared/services/local-services/wrapper/app-user-wrapper.service";
import { OperationalAreaAccessWrapperService } from "@shared/services/local-services/wrapper/operational-area-access-wrapper.service";
import { AppUserViewModel } from '@shared/models/view/app-user.view';
import { ICommonFilters } from '@shared/models/interfaces/base/IFilters';
import { of, finalize } from 'rxjs';
import { OperationalAreaAccessKeysEnum } from "@shared/enums/operational-area-access-keys.enum";
import { isNullOrUndefined } from "@shared/functions/utility.functions";
import {
	FunctionalAreaViewModel,
	OperationalAreaViewModel,
	SubOperationalAreaViewModel
} from "@shared/models/view/operational-area-view.model";
import { ITableCellTemplate, ITableColumn, ITableRowClassFormatter } from '@ui/tables/generic-table/model/generic-table.model';

@Component({
  selector: 'app-user-operational-area-access-view',
  templateUrl: './user-operational-area-access-view.component.html',
  styleUrls: ['./user-operational-area-access-view.component.scss']
})
export class UserOperationalAreaAccessViewComponent extends BaseComponent implements OnInit, AfterViewInit{

  @ViewChild("checkBoxTemplate") checkBoxTemplate: TemplateRef<any>;
	@ViewChild("subTileExpandableTemplate") subTileExpandableTemplate: TemplateRef<any>;
	@ViewChild("mapAccessHeaderTemplate") mapAccessHeaderTemplate: TemplateRef<any>;

  @Input() userIdUlid: string;
	@Input() isViewMode: boolean;
	@Input() disableCheckbox: boolean;
  @Input() attachedOaToUserData: any = {};
	@Input() totalItems: number;

	attachedOaToUserList: any[] = [];
  isOaListLoading: boolean = true;
	initialOaList: OperationalAreaViewModel[] = [];
	userDetails?: AppUserViewModel;
	headerCellTemplate: ITableCellTemplate;
	subOaRowClassFormatter: ITableRowClassFormatter;
	functionRowClassFormatter: ITableRowClassFormatter;
	mapAccessColumns: ITableColumn<OperationalAreaViewModel>[] = [];
	subOaColumns: ITableColumn<SubOperationalAreaViewModel>[] = [];
  pageConfig: ICommonFilters = {
		q: {
			filters: {
				userIds: []
			}
		}
	};

  constructor(
		private appUserWrapperService: AppUserWrapperService,
		private operationalAreaAccessWrapperService: OperationalAreaAccessWrapperService,
		private translocoService: TranslocoService,
		private activatedRoute: ActivatedRoute,
		private utilityService: UtilityService,
		private router: Router,
		private changeDetectorRef: ChangeDetectorRef
	) {
		super();
	}

  ngOnInit() {
		this.loadOperationalAreaList();
		this.getUserDetails();
	}

  ngAfterViewInit() {
		setTimeout(() => {
			this.setMapAccessColumns();
			this.setSubOaAccessColumns();
		}, 200);
		this.changeDetectorRef.detectChanges();
	}

  private getUserDetails() {
		this.appUserWrapperService
			.getUser(this.userIdUlid as string)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: userDetails => {
					this.userDetails = userDetails;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

  private loadOperationalAreaList() {

    this.isOaListLoading = true;
    const pageConfig: ICommonFilters = {
      q: {
        pageSize: -1
      },
      page: 1,
      sortField: 'PriorityLevel',
      sortType: 'asc'
    };

    this.operationalAreaAccessWrapperService
      .getOperationalArea(pageConfig)
      .pipe(
        this.pickFirstOrUntil(),
        finalize(() => {
          this.isOaListLoading = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: oaList => {
          this.initialOaList = oaList.items;
          if(this.attachedOaToUserData) this.mapAccessedOaToUser()
        }
      });
	}

  updateOaAccess(
		isChecked: boolean,
		oa: OperationalAreaViewModel | SubOperationalAreaViewModel | FunctionalAreaViewModel,
		col: ITableColumn<OperationalAreaViewModel>
	) {
		const fieldId = col["fieldId"] as OperationalAreaAccessKeysEnum;
		oa.config[fieldId] = isChecked;

		if (fieldId !== OperationalAreaAccessKeysEnum.isViewAccess && isChecked) {
			oa.config["isViewAccess"] = true;
		}

		if (!oa.config[OperationalAreaAccessKeysEnum.isViewAccess]) {
			this.removeAllAccessOfOa(oa);
		}

		if ((oa as OperationalAreaViewModel | SubOperationalAreaViewModel)?.tiles?.length)
			this.setSubOaAccessValues(isChecked, (oa as OperationalAreaViewModel | SubOperationalAreaViewModel).tiles, col);
		this.checkForIndeterminate();
		this.changeDetectorRef.detectChanges();
	}

	mapAccessedOaToUser() {

    this.attachedOaToUserData.attachedOas.forEach((item: any) => {

			const oaIndex = this.initialOaList.findIndex(oa => oa.id === item.oaIdUlid);
      const subOaIndex = this.initialOaList[oaIndex].tiles.findIndex(subOa => subOa.id === item.tileIdUlid);
			this.initialOaList[oaIndex].tiles[subOaIndex].tiles.forEach(mapTile => {
        mapTile.config.isViewAccess = item.isViewAccess;
        mapTile.config.isEditAccess = item.isEditAccess;
        mapTile.config.isPrintAccess = item.isPrintAccess;
        mapTile.config.isSearchAccess = item.isSearchAccess;
        mapTile.config.isDeleteAccess = item.isDeleteAccess;

        mapTile.config.isReadAccess = item.isReadAccess;
        mapTile.config.isWriteAccess = item.isWriteAccess;
			});
    })
		this.checkForIndeterminate();
	}

	private checkForIndeterminate() {
		const allowedKeys = ["isViewAccess", "isEditAccess", "isSearchAccess", "isDeleteAccess", "isPrintAccess", "isReadAccess", "isWriteAccess"];
		for (const [oaIndex, oa] of this.initialOaList.entries()) {
			for (const [subOaIndex, subOaTile] of oa.tiles.entries()) {
				for (const fieldId of allowedKeys) {
					this.checkForSubOaAndOaState(fieldId as OperationalAreaAccessKeysEnum, oaIndex, subOaIndex);
					this.checkForSubOaAndOaState(fieldId as OperationalAreaAccessKeysEnum, oaIndex);
				}
			}
		}
	}

  private getSubOACheckedItemCount(fieldId: OperationalAreaAccessKeysEnum, oaIndex: number) {
		let tile = this.initialOaList[oaIndex];
		const count = tile.tiles.filter(
			item => item.config[(fieldId + "Indeterminate") as OperationalAreaAccessKeysEnum] || !item.config[fieldId]
		);
		return { tile, count };
	}

	private getFunctionCheckedItemCount(fieldId: OperationalAreaAccessKeysEnum, oaIndex: number, subOaIndex: number) {
		let tile = this.initialOaList[oaIndex].tiles[subOaIndex];
		const count = tile.tiles.filter(item => !item.config[fieldId]);
		return { tile, count };
	}

	private checkForSubOaAndOaState(fieldId: OperationalAreaAccessKeysEnum, oaIndex: number, subOaIndex?: number) {
		const { tile, count } = isNullOrUndefined(subOaIndex)
			? this.getSubOACheckedItemCount(fieldId, oaIndex)
			: this.getFunctionCheckedItemCount(fieldId, oaIndex, subOaIndex as number);
		if (count.length === 0) {
			tile.config[fieldId] = true;
			tile.config[(fieldId + "Indeterminate") as OperationalAreaAccessKeysEnum] = false;
		} else if (count.length < tile.tiles.length) {
			tile.config[fieldId] = false;
			tile.config[(fieldId + "Indeterminate") as OperationalAreaAccessKeysEnum] = true;
		} else {
			tile.config[fieldId] = false;
			tile.config[(fieldId + "Indeterminate") as OperationalAreaAccessKeysEnum] = false;
		}

		if(tile.tiles.length === 0) {
			tile.config[fieldId] = false;
		}
	}

  private setSubOaAccessValues(
		isChecked: boolean,
		tiles: (OperationalAreaViewModel | SubOperationalAreaViewModel | FunctionalAreaViewModel)[],
		col: ITableColumn<OperationalAreaViewModel>
	) {
		tiles.forEach(subOaTiles => {
			const fieldId = col["fieldId"] as OperationalAreaAccessKeysEnum;
			subOaTiles.config[fieldId] = isChecked;

			if (
				(subOaTiles as SubOperationalAreaViewModel).tiles &&
				(subOaTiles as SubOperationalAreaViewModel).tiles.length
			) {
				this.setSubOaAccessValues(isChecked, (subOaTiles as SubOperationalAreaViewModel).tiles, col);
			}

			if (fieldId !== OperationalAreaAccessKeysEnum.isViewAccess && isChecked) {
				subOaTiles.config["isViewAccess"] = isChecked;
			}
		});
	}

  private removeAllAccessOfOa(oa: OperationalAreaViewModel | SubOperationalAreaViewModel | FunctionalAreaViewModel) {
		oa.config = {} as { [key in OperationalAreaAccessKeysEnum]: boolean };
		if ((oa as OperationalAreaViewModel)?.tiles?.length)
			this.removeAllAccessOfSubOaAndFunctions((oa as OperationalAreaViewModel).tiles);
	}

	private removeAllAccessOfSubOaAndFunctions(tiles: (OperationalAreaViewModel | SubOperationalAreaViewModel)[]) {
		tiles.forEach(subOaTiles => {
			subOaTiles.config = {} as { [key in OperationalAreaAccessKeysEnum]: boolean };

			if (subOaTiles.tiles && subOaTiles.tiles.length) {
				this.removeAllAccessOfSubOaAndFunctions(subOaTiles.tiles as SubOperationalAreaViewModel[]);
			}
		});
	}

  private setMapAccessColumns() {
		this.headerCellTemplate = { mapAccess: this.mapAccessHeaderTemplate };

    this.mapAccessColumns = [
			{
				columnLabel: this.translocoService.selectTranslate(
					`Map Access for Role ${this.totalItems}`,
					{ totalItems: this.totalItems },
					"userManagementSetup"
				),
				valueFieldPath: ["title"],
				fieldId: "mapAccess",
				width: "50%",
				class: "map-access-header-padding",
				sortable: false,
				showExpand: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Read", {}, "userManagementSetup"),
				valueFieldPath: null,
				fieldId: "isReadAccess",
				cellTemplate: this.checkBoxTemplate,
				class: "align-center",
				width: "120px",
				sortable: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("Write", {}, "userManagementSetup"),
				valueFieldPath: null,
				fieldId: "isWriteAccess",
				cellTemplate: this.checkBoxTemplate,
				class: "align-center",
				width: "120px",
				sortable: false
			},
			// {
			// 	columnLabel: this.translocoService.selectTranslate("Search", {}, "userManagementSetup"),
			// 	valueFieldPath: null,
			// 	fieldId: "isSearchAccess",
			// 	cellTemplate: this.checkBoxTemplate,
			// 	class: "align-center",
			// 	width: "120px",
			// 	sortable: false
			// },
			// {
			// 	columnLabel: this.translocoService.selectTranslate("Print", {}, "userManagementSetup"),
			// 	valueFieldPath: null,
			// 	fieldId: "isPrintAccess",
			// 	cellTemplate: this.checkBoxTemplate,
			// 	class: "align-center",
			// 	width: "120px",
			// 	sortable: false
			// },
			// {
			// 	columnLabel: this.translocoService.selectTranslate("Delete", {}, "userManagementSetup"),
			// 	valueFieldPath: null,
			// 	fieldId: "isDeleteAccess",
			// 	cellTemplate: this.checkBoxTemplate,
			// 	class: "align-center",
			// 	width: "120px",
			// 	sortable: false
			// }
		];
	}

  private setSubOaAccessColumns() {
		// this.subOaColumns = [
		// 	{
		// 		columnLabel: of(""),
		// 		valueFieldPath: ["title"],
		// 		fieldId: "mapAccess",
		// 		width: "50%",
		// 		class: "map-access-level-one-padding",
		// 		sortable: false,
		// 		showExpand: true
		// 	},
		// 	{
		// 		columnLabel: of(""),
		// 		valueFieldPath: null,
		// 		fieldId: "isViewAccess",
		// 		cellTemplate: this.checkBoxTemplate,
		// 		class: "align-center",
		// 		width: "120px",
		// 		sortable: false
		// 	},
		// 	{
		// 		columnLabel: of(""),
		// 		valueFieldPath: null,
		// 		fieldId: "isEditAccess",
		// 		cellTemplate: this.checkBoxTemplate,
		// 		class: "align-center",
		// 		width: "120px",
		// 		sortable: false
		// 	},
		// 	{
		// 		columnLabel: of(""),
		// 		valueFieldPath: null,
		// 		fieldId: "isSearchAccess",
		// 		cellTemplate: this.checkBoxTemplate,
		// 		class: "align-center",
		// 		width: "120px",
		// 		sortable: false
		// 	},
		// 	{
		// 		columnLabel: of(""),
		// 		valueFieldPath: null,
		// 		fieldId: "isPrintAccess",
		// 		cellTemplate: this.checkBoxTemplate,
		// 		class: "align-center",
		// 		width: "120px",
		// 		sortable: false
		// 	},
		// 	{
		// 		columnLabel: of(""),
		// 		valueFieldPath: null,
		// 		fieldId: "isDeleteAccess",
		// 		cellTemplate: this.checkBoxTemplate,
		// 		class: "align-center",
		// 		width: "120px",
		// 		sortable: false
		// 	}
		// ];

    this.subOaColumns = [
			{
				columnLabel: of(""),
				valueFieldPath: ["title"],
				fieldId: "mapAccess",
				width: "50%",
				class: "map-access-level-one-padding",
				sortable: false,
				showExpand: true
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "isReadAccess",
				cellTemplate: this.checkBoxTemplate,
				class: "align-center",
				width: "120px",
				sortable: false
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "isWriteAccess",
				cellTemplate: this.checkBoxTemplate,
				class: "align-center",
				width: "120px",
				sortable: false
			},
			// {
			// 	columnLabel: of(""),
			// 	valueFieldPath: null,
			// 	fieldId: "isSearchAccess",
			// 	cellTemplate: this.checkBoxTemplate,
			// 	class: "align-center",
			// 	width: "120px",
			// 	sortable: false
			// },
			// {
			// 	columnLabel: of(""),
			// 	valueFieldPath: null,
			// 	fieldId: "isPrintAccess",
			// 	cellTemplate: this.checkBoxTemplate,
			// 	class: "align-center",
			// 	width: "120px",
			// 	sortable: false
			// },
			// {
			// 	columnLabel: of(""),
			// 	valueFieldPath: null,
			// 	fieldId: "isDeleteAccess",
			// 	cellTemplate: this.checkBoxTemplate,
			// 	class: "align-center",
			// 	width: "120px",
			// 	sortable: false
			// }
		];
		this.setSubOaRowClassFormatted();
	}

  private setSubOaRowClassFormatted() {
		this.subOaRowClassFormatter = {
			bgAsscent50: (data: SubOperationalAreaViewModel, index) => {
				return true;
			}
		};
	}

  // private setFunctionOaAccessColumns() {
	// 	this.functionOaColumns = [
	// 		{
	// 			columnLabel: of(""),
	// 			valueFieldPath: ["title"],
	// 			fieldId: "mapAccess",
	// 			width: "50%",
	// 			class: "map-access-level-two-padding",
	// 			sortable: false,
	// 			showExpand: true
	// 		},
	// 		{
	// 			columnLabel: of(""),
	// 			valueFieldPath: null,
	// 			fieldId: "isViewAccess",
	// 			cellTemplate: this.checkBoxTemplate,
	// 			class: "align-center",
	// 			width: "120px",
	// 			sortable: false
	// 		},
	// 		{
	// 			columnLabel: of(""),
	// 			valueFieldPath: null,
	// 			fieldId: "isEditAccess",
	// 			cellTemplate: this.checkBoxTemplate,
	// 			class: "align-center",
	// 			width: "120px",
	// 			sortable: false
	// 		},
	// 		{
	// 			columnLabel: of(""),
	// 			valueFieldPath: null,
	// 			fieldId: "isSearchAccess",
	// 			cellTemplate: this.checkBoxTemplate,
	// 			class: "align-center",
	// 			width: "120px",
	// 			sortable: false
	// 		},
	// 		{
	// 			columnLabel: of(""),
	// 			valueFieldPath: null,
	// 			fieldId: "isPrintAccess",
	// 			cellTemplate: this.checkBoxTemplate,
	// 			class: "align-center",
	// 			width: "120px",
	// 			sortable: false
	// 		},
	// 		{
	// 			columnLabel: of(""),
	// 			valueFieldPath: null,
	// 			fieldId: "isDeleteAccess",
	// 			cellTemplate: this.checkBoxTemplate,
	// 			class: "align-center",
	// 			width: "120px",
	// 			sortable: false
	// 		}
	// 	];
	// 	this.setFunctionRowClassFormatted();
	// }

  // private setFunctionRowClassFormatted() {
	// 	this.functionRowClassFormatter = {
	// 		bgAsscent100: (data: FunctionalAreaViewModel, index) => {
	// 			return true;
	// 		}
	// 	};
	// }
}
