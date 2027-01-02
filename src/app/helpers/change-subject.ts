// Subscribes to a BehaviourSubject from a source observable, but only fires when an actual value is set and changed.
// Useful for avoiding duplicate, common requests.
import {BehaviorSubject, filter, Observable, take, tap} from "rxjs";

export class ChangeSubject<TData> {
    private subject: BehaviorSubject<TData> = new BehaviorSubject<TData>(undefined!);
    private madeRequest: boolean = false;
    private observable: () => Observable<TData>;

    private previousValue: TData | undefined;

    constructor(observable: () => Observable<TData>) {
        this.observable = observable
    }

    private consumeObservable() {
        this.observable().subscribe({
            error: error => {
                this.subject.error(error);
            },
            next: data => {
                this.subject.next(data);
            }
        });
    }

    public tryLoad(): boolean {
        if (this.madeRequest) return false;

        this.consumeObservable();
        this.madeRequest = true;
        return true;
    }

    asObservable() {
        this.tryLoad();

        return this.subject.asObservable().pipe(
            filter(value => value !== undefined && (!this.previousValue || this.previousValue !== value)),
            tap(value => {
                console.log("overwriting previous value '" + this.previousValue + "' with '" + value + "'");
                this.previousValue = value
            })
        );
    }
}
