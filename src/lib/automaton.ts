/**
 * Thompson's Construction Algorithm for Regex to NFA conversion.
 * 
 * This engine converts a regex string into a set of States and Transitions
 * that can be visualized as a finite automaton.
 */

export interface Transition {
    to: number;
    label: string | null; // null represents epsilon (ε)
}

export interface AutomatonState {
    id: number;
    transitions: Transition[];
    isAccept: boolean;
}

export interface AutomatonGraph {
    states: AutomatonState[];
    startId: number;
}

class NFAFragment {
    constructor(public start: number, public end: number) {}
}

export class AutomatonEngine {
    private states: AutomatonState[] = [];
    private stateCounter = 0;

    private createState(isAccept: boolean = false): number {
        const id = this.stateCounter++;
        this.states.push({ id, transitions: [], isAccept });
        return id;
    }

    private addTransition(from: number, to: number, label: string | null) {
        this.states[from].transitions.push({ to, label });
    }

    /**
     * Preprocesses regex to handle literal characters, escapes, character classes, and anchors.
     */
    private preprocess(regex: string): string[] {
        const tokens: string[] = [];
        const specialOps = new Set(['*', '+', '?', '|', '(', ')']);
        
        for (let i = 0; i < regex.length; i++) {
            let char = regex[i];
            
            // 1. Handle character classes [a-z0-9]
            if (char === '[') {
                let end = i;
                let foundEnd = false;
                let balance = 1;
                for (let j = i + 1; j < regex.length; j++) {
                    if (regex[j] === '[' && regex[j-1] !== '\\') balance++;
                    if (regex[j] === ']' && regex[j-1] !== '\\') balance--;
                    if (balance === 0) {
                        end = j;
                        foundEnd = true;
                        break;
                    }
                }
                if (foundEnd) {
                    tokens.push(regex.substring(i, end + 1));
                    i = end;
                } else {
                    tokens.push(char);
                }
            } 
            // 2. Handle common escapes and dots
            else if (char === '\\' && i + 1 < regex.length) {
                // Handle \d, \w, \s, etc.
                tokens.push('\\' + regex[i+1]);
                i++;
            } 
            else if (char === '.') {
                tokens.push('.');
            }
            // 3. Handle anchors (treat as epsilon for visualization)
            else if (char === '^' || char === '$') {
                tokens.push('ε_anchor');
            }
            // 4. Handle regular operators and literals
            else {
                tokens.push(char);
            }

            // 5. Insert explicit concatenation dot if needed
            if (i + 1 < regex.length) {
                const next = regex[i+1];
                const currentToken = tokens[tokens.length - 1];
                
                // Concatenation occurs between:
                // - operand and operand
                // - operand and '('
                // - ')' and operand
                // - quantifier and operand (e.g. 'a*b')
                // - quantifier and '('
                
                const isCurrentOperand = !['(', '|'].includes(currentToken);
                const isNextOperand = !['|', '*', '+', '?', ')'].includes(next);

                if (isCurrentOperand && isNextOperand) {
                    tokens.push('__CONCAT__');
                }
            }
        }
        return tokens;
    }

    /**
     * Basic Regex to NFA conversion using a stack-based approach.
     */
    public build(regex: string): AutomatonGraph {
        this.states = [];
        this.stateCounter = 0;
        
        if (!regex) {
            const start = this.createState(true);
            return { states: this.states, startId: start };
        }

        // Extremely basic support for {n,m} - converts to simple quantifier for visualization
        // and ignore lookarounds/complex groups for the diagram
        const normalizedRegex = regex
            .replace(/\{\d+,?\d*\}/g, '+')
            .replace(/\(\?[:=!][^)]+\)/g, '') // Remove lookarounds
            .replace(/\(\?:/g, '('); // Treat non-capturing groups as normal

        const tokens = this.preprocess(normalizedRegex);
        const fragmentStack: NFAFragment[] = [];
        const operatorStack: string[] = [];

        const precedence: Record<string, number> = {
            '|': 1,
            '__CONCAT__': 2,
            '*': 3, '+': 3, '?': 3
        };

        const processOperator = (op: string) => {
            try {
                if (op === '*' || op === '+' || op === '?') {
                    if (fragmentStack.length < 1) return;
                    const frag = fragmentStack.pop()!;
                    const start = this.createState();
                    const end = this.createState();
                    
                    if (op === '*' || op === '?') {
                        this.addTransition(start, end, null);
                    }
                    
                    this.addTransition(start, frag.start, null);
                    this.addTransition(frag.end, end, null);
                    
                    if (op === '*' || op === '+') {
                        this.addTransition(frag.end, frag.start, null);
                    }
                    
                    fragmentStack.push(new NFAFragment(start, end));
                } else if (op === '__CONCAT__') {
                    if (fragmentStack.length < 2) return;
                    const frag2 = fragmentStack.pop()!;
                    const frag1 = fragmentStack.pop()!;
                    this.addTransition(frag1.end, frag2.start, null);
                    fragmentStack.push(new NFAFragment(frag1.start, frag2.end));
                } else if (op === '|') {
                    if (fragmentStack.length < 2) return;
                    const frag2 = fragmentStack.pop()!;
                    const frag1 = fragmentStack.pop()!;
                    const start = this.createState();
                    const end = this.createState();
                    this.addTransition(start, frag1.start, null);
                    this.addTransition(start, frag2.start, null);
                    this.addTransition(frag1.end, end, null);
                    this.addTransition(frag2.end, end, null);
                    fragmentStack.push(new NFAFragment(start, end));
                }
            } catch (e) {
                console.error("Operator processing failed", e);
            }
        };

        for (const token of tokens) {
            if (token === '(') {
                operatorStack.push(token);
            } else if (token === ')') {
                while (operatorStack.length > 0 && operatorStack[operatorStack.length - 1] !== '(') {
                    processOperator(operatorStack.pop()!);
                }
                operatorStack.pop();
            } else if (precedence[token]) {
                while (operatorStack.length > 0 && precedence[operatorStack[operatorStack.length - 1]] >= precedence[token]) {
                    processOperator(operatorStack.pop()!);
                }
                operatorStack.push(token);
            } else {
                // Literal, class, escape, or anchor
                const start = this.createState();
                const end = this.createState();
                const label = token === 'ε_anchor' ? null : token;
                this.addTransition(start, end, label);
                fragmentStack.push(new NFAFragment(start, end));
            }
        }

        while (operatorStack.length > 0) {
            const op = operatorStack.pop()!;
            if (op !== '(') processOperator(op);
        }

        const finalFrag = fragmentStack.pop();
        if (finalFrag) {
            this.states[finalFrag.end].isAccept = true;
            return { states: this.states, startId: finalFrag.start };
        }

        return { states: this.states, startId: this.states[0]?.id || 0 };
    }

    /**
     * Converts the NFA to a mermaid markdown flow diagram.
     */
    public toMermaid(graph: AutomatonGraph): string {
        let mermaid = 'graph LR\n';
        mermaid += '  classDef start fill:#4f46e5,stroke:#4338ca,color:#fff,stroke-width:2px;\n';
        mermaid += '  classDef accept fill:#059669,stroke:#047857,color:#fff,stroke-width:2px;\n';
        mermaid += '  classDef basic fill:none,stroke:#3f3f46,color:#a1a1aa;\n';
        
        mermaid += `  S${graph.startId}((Start)):::start\n`;

        graph.states.forEach(state => {
            const stateName = `S${state.id}`;
            if (state.id === graph.startId) return; // Already handled

            let shape = `(${state.id})`;
            let className = 'basic';

            if (state.isAccept) {
                shape = `((${state.id}))`;
                className = 'accept';
            }
            
            mermaid += `  ${stateName}${shape}:::${className}\n`;
            
            state.transitions.forEach(trans => {
                const toName = `S${trans.to}`;
                let label = trans.label === null ? 'ε' : trans.label;
                
                // Cleaning label for Mermaid syntax
                label = label.replace(/"/g, "'").replace(/\[/g, '(').replace(/\]/g, ')');
                
                mermaid += `  ${stateName} -- "${label}" --> ${toName}\n`;
            });
        });

        return mermaid;
    }
}
