import { Subject } from "rxjs";

import { Directive, ElementRef, Input, OnDestroy, OnInit } from "@angular/core";
import { ScrollService } from "@shared/services/global-services/wrapper/scroll.service";

@Directive({
	selector: "[appOnScrollLoad]",
	standalone: true
})
export class ScrollDirective implements OnInit, OnDestroy {
	@Input() scrollEnum: string;
	private scrollSubject = new Subject<void>();
	private destroy$ = new Subject<void>();

	constructor(private el: ElementRef<HTMLElement>, private onScrollLoadService: ScrollService) {}

	ngOnInit() {
		this.el.nativeElement.addEventListener("scroll", this.onScroll.bind(this));
	}

	ngOnDestroy() {
		this.scrollSubject.unsubscribe();
		this.el.nativeElement.removeEventListener("scroll", this.onScroll.bind(this));
		this.destroy$.next();
		this.destroy$.complete();
	}

	private onScroll() {
		const ele = this.el.nativeElement;
		const scrollTop = ele.scrollTop;
		const scrollHeight = ele.scrollHeight;
		const offsetHeight = ele.offsetHeight;
		if (offsetHeight + scrollTop >= scrollHeight) {
			this.onScrollLoadService.emitScrollIdentifier(this.scrollEnum as string);
		}
	}
}
