# 🛠️ 코드 리팩토링 가이드

10년차 개발자 수준의 코드 안정화 및 최적화 가이드

---

## ✅ 완료된 개선 사항

### 1. **공통 유틸리티 함수 추출**

#### **`lib/utils/scoreUtils.ts`**
```typescript
import { getScoreBadge, getScoreColor, getGrade, calculateAverage } from '@/lib/utils/scoreUtils';

// ❌ Before: 모든 파일에 중복
const getScoreBadge = (score: number) => { ... }

// ✅ After: 한 곳에서 관리
const badge = getScoreBadge(85); // { variant: 'info', label: 'B', color: 'text-blue-700' }
```

#### **`lib/utils/dateUtils.ts`**
```typescript
import { formatDate, formatRelativeTime, formatDueDate } from '@/lib/utils/dateUtils';

// ❌ Before: 날짜 포맷팅 로직 중복
const formatDate = (date: string) => new Date(date).toLocaleDateString(...);

// ✅ After: 통일된 포맷팅
const formatted = formatDate('2025-01-15', 'ko-KR'); // "2025년 1월 15일"
const relative = formatRelativeTime('2025-01-14'); // "1일 전"
```

---

### 2. **공통 UI 컴포넌트**

#### **`components/common/LoadingState.tsx`**
```typescript
import { LoadingState } from '@/components/common';

// ❌ Before: 로딩 UI 중복
<div className="flex items-center justify-center min-h-[400px]">
  <Spinner size="lg" />
  <Text>Loading...</Text>
</div>

// ✅ After: 재사용 가능한 컴포넌트
<LoadingState message="데이터 로딩 중..." size="lg" />
```

#### **`components/common/ErrorState.tsx`**
```typescript
import { ErrorState } from '@/components/common';

// ❌ Before: 에러 UI 중복
<Alert variant="error" description={error} />
<Button onClick={loadData}>Retry</Button>

// ✅ After
<ErrorState 
  message={error} 
  onRetry={loadData}
  retryLabel="다시 시도"
/>
```

#### **`components/common/EmptyState.tsx`**
```typescript
import { EmptyState } from '@/components/common';

// ✅ 빈 상태 표시
<EmptyState
  title="등록된 학생이 없습니다"
  description="새 학생을 추가해보세요"
  action={{ label: "학생 추가", onClick: handleAdd }}
/>
```

---

## 🚀 적용해야 할 최적화 패턴

### 1. **React.memo로 불필요한 리렌더링 방지**

```typescript
// ❌ Before: 부모가 리렌더링되면 항상 리렌더링
export const ScoreDashboard = ({ score, questionCount }: Props) => { ... }

// ✅ After: props가 변경될 때만 리렌더링
export const ScoreDashboard = memo(({ score, questionCount }: Props) => { ... });
```

**적용 대상:**
- 순수 표시 컴포넌트
- 무거운 계산을 포함한 컴포넌트
- 자주 리렌더링되는 부모의 자식 컴포넌트

---

### 2. **useMemo로 비싼 계산 메모이제이션**

```typescript
// ❌ Before: 매 렌더링마다 재계산
const filteredStudents = students.filter(s => s.score > 80).sort(...);
const average = filteredStudents.reduce(...) / filteredStudents.length;

// ✅ After: dependencies가 변경될 때만 재계산
const filteredStudents = useMemo(() => {
  return students
    .filter(s => s.score > 80)
    .sort((a, b) => b.score - a.score);
}, [students]);

const average = useMemo(() => {
  if (filteredStudents.length === 0) return 0;
  return filteredStudents.reduce((sum, s) => sum + s.score, 0) / filteredStudents.length;
}, [filteredStudents]);
```

**적용 기준:**
- 배열 filter, map, sort 같은 연산
- 복잡한 계산
- 객체/배열 생성

---

### 3. **useCallback으로 함수 메모이제이션**

```typescript
// ❌ Before: 매 렌더링마다 새 함수 생성 → 자식 리렌더링
const handleClick = (id: string) => {
  navigate(`/detail/${id}`);
};

// ✅ After: 함수 재사용 → 자식 리렌더링 방지
const handleClick = useCallback((id: string) => {
  navigate(`/detail/${id}`);
}, [navigate]);
```

**적용 대상:**
- 자식 컴포넌트에 props로 전달되는 함수
- useEffect의 dependency로 사용되는 함수
- 이벤트 핸들러

---

### 4. **useEffect dependency 정확히 지정**

```typescript
// ❌ Before: dependency 누락 → 버그 발생 가능
useEffect(() => {
  loadData();
}, []); // loadData가 id에 의존하는데 누락!

// ✅ After: 모든 dependency 명시
useEffect(() => {
  loadData();
}, [id, loadData]); // 또는 loadData를 useCallback으로 감싸기
```

---

### 5. **로딩/에러 상태 통일**

```typescript
// ❌ Before: 각 페이지마다 다른 UI
if (isLoading) return <div>Loading...</div>;
if (error) return <div>{error}</div>;

// ✅ After: 공통 컴포넌트 사용
import { LoadingState, ErrorState } from '@/components/common';

if (isLoading) return <LoadingState message="로딩 중..." />;
if (error) return <ErrorState message={error} onRetry={loadData} />;
```

---

### 6. **타입 안정성 강화**

```typescript
// ❌ Before: any 타입 사용
const handleSubmit = async (data: any) => { ... }
const students: any[] = [];

// ✅ After: 구체적인 타입 정의
interface StudentFormData {
  name: string;
  email: string;
  grade: number;
}

const handleSubmit = async (data: StudentFormData) => { ... }
const students: Student[] = [];
```

---

### 7. **컴포넌트 분리 (Single Responsibility)**

```typescript
// ❌ Before: 거대한 컴포넌트 (500+ lines)
export const StudentList = () => {
  // 데이터 로딩
  // 필터링
  // 정렬
  // UI 렌더링
  // 통계 계산
  // ...
  return <div>{/* 500 lines of JSX */}</div>;
};

// ✅ After: 책임별로 분리
export const StudentList = () => {
  const { students, isLoading, error } = useStudents();
  const { filtered, statistics } = useStudentFilter(students);
  
  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;
  
  return (
    <>
      <StudentStatistics stats={statistics} />
      <StudentFilters onFilterChange={handleFilter} />
      <StudentGrid students={filtered} />
    </>
  );
};
```

**분리 기준:**
- UI 로직 → 컴포넌트
- 비즈니스 로직 → 커스텀 훅
- 상태 관리 → 커스텀 훅
- 유틸리티 → utils 폴더

---

## 📝 리팩토링 체크리스트

### **모든 페이지에 적용**

- [ ] **공통 유틸 함수 사용**
  - [ ] `getScoreBadge()` 대신 `scoreUtils` 사용
  - [ ] 날짜 포맷팅은 `dateUtils` 사용
  
- [ ] **공통 UI 컴포넌트 사용**
  - [ ] 로딩 → `<LoadingState />`
  - [ ] 에러 → `<ErrorState />`
  - [ ] 빈 상태 → `<EmptyState />`

- [ ] **성능 최적화**
  - [ ] 무거운 계산 → `useMemo`
  - [ ] 자식에 전달하는 함수 → `useCallback`
  - [ ] 순수 표시 컴포넌트 → `React.memo`

- [ ] **타입 안정성**
  - [ ] `any` 제거
  - [ ] 모든 props에 interface/type 정의
  - [ ] API 응답에 타입 정의

- [ ] **코드 품질**
  - [ ] useEffect dependency 정확히 지정
  - [ ] 중복 코드 제거
  - [ ] 컴포넌트 500줄 이상이면 분리

---

## 🎯 우선 적용 대상 페이지

### **High Priority** (사용 빈도 높음)
1. `Student/Assignments/AssignmentSolve.tsx` ✅ (최적화 완료)
2. `Student/Feedback/FeedbackResult.tsx` ✅ (최적화 완료)
3. `Teacher/Students/StudentList.tsx` 
4. `Teacher/Submissions/SubmissionList.tsx`
5. `Parent/Results/ChildResults.tsx`

### **Medium Priority**
6. `Student/Home/StudentHome.tsx`
7. `Teacher/Dashboard/AIInsights.tsx`
8. `Admin/Classes/ClassList.tsx`

### **Low Priority** (단순한 페이지)
- Login 페이지들
- Settings 페이지들
- Profile 페이지들

---

## 💡 리팩토링 예시

### **Before: StudentList.tsx (최적화 전)**

```typescript
export const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  useEffect(() => {
    loadStudents();
  }, []);
  
  const loadStudents = async () => {
    const data = await getStudents();
    setStudents(data);
  };
  
  // 매 렌더링마다 재계산! ❌
  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  // 매 렌더링마다 재계산! ❌
  const average = filteredStudents.reduce((sum, s) => sum + s.score, 0) / filteredStudents.length;
  
  // 매 렌더링마다 새 함수 생성! ❌
  const handleClick = (id) => {
    navigate(`/student/${id}`);
  };
  
  if (isLoading) {
    return <div>Loading...</div>; // 중복 UI ❌
  }
  
  return (
    <div>
      {/* 500 lines of JSX... */}
    </div>
  );
};
```

### **After: StudentList.tsx (최적화 후)**

```typescript
import { memo, useMemo, useCallback } from 'react';
import { LoadingState, ErrorState } from '@/components/common';
import { calculateAverage } from '@/lib/utils/scoreUtils';

export const StudentList = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState<Student[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // useCallback으로 함수 메모이제이션
  const loadStudents = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getStudents();
      setStudents(data);
    } catch (err) {
      setError('Failed to load students');
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  useEffect(() => {
    loadStudents();
  }, [loadStudents]);
  
  // useMemo로 필터링 결과 메모이제이션
  const filteredStudents = useMemo(() => {
    return students.filter(s => 
      s.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [students, searchQuery]);
  
  // useMemo로 계산 메모이제이션
  const statistics = useMemo(() => ({
    average: calculateAverage(filteredStudents.map(s => s.score)),
    total: filteredStudents.length,
    excellent: filteredStudents.filter(s => s.score >= 90).length,
  }), [filteredStudents]);
  
  // useCallback으로 이벤트 핸들러 메모이제이션
  const handleClick = useCallback((id: string) => {
    navigate(`/student/${id}`);
  }, [navigate]);
  
  // 공통 컴포넌트 사용
  if (isLoading) return <LoadingState message="학생 목록 로딩 중..." />;
  if (error) return <ErrorState message={error} onRetry={loadStudents} />;
  
  return (
    <>
      <StudentStatistics stats={statistics} />
      <StudentGrid 
        students={filteredStudents} 
        onClick={handleClick} 
      />
    </>
  );
};

// 순수 표시 컴포넌트는 memo로 감싸기
const StudentStatistics = memo(({ stats }: { stats: Statistics }) => {
  return (
    <div className="grid grid-cols-3 gap-4">
      <StatCard label="평균" value={stats.average} />
      <StatCard label="전체" value={stats.total} />
      <StatCard label="우수" value={stats.excellent} />
    </div>
  );
});

const StudentGrid = memo(({ 
  students, 
  onClick 
}: { 
  students: Student[]; 
  onClick: (id: string) => void;
}) => {
  return (
    <div className="grid grid-cols-3 gap-4">
      {students.map(student => (
        <StudentCard 
          key={student.id} 
          student={student} 
          onClick={() => onClick(student.id)} 
        />
      ))}
    </div>
  );
});
```

---

## 🎓 학습 자료

- [React Performance Optimization](https://react.dev/learn/render-and-commit)
- [When to useMemo and useCallback](https://kentcdodds.com/blog/usememo-and-usecallback)
- [React.memo Guide](https://react.dev/reference/react/memo)

---

**모든 페이지에 이 패턴을 적용하여 안정적이고 성능 좋은 코드베이스를 만드세요!** 🚀

