import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Topbar } from '../../src/components/Topbar';
import { DocumentSelector } from '../../src/components/DocumentSelector';
import { CitationBadge } from '../../src/components/CitationBadge';
import { QuickQuestions } from '../../src/components/QuickQuestions';
import { RAGPanel } from '../../src/components/RAGPanel';

describe('UI Functional Components', () => {
  it('FTC-TOP-01: Topbar renders brand logo and title', () => {
    render(<Topbar onOpenHelp={vi.fn()} />);
    expect(screen.getByText('AvailLogic')).toBeInTheDocument();
    expect(screen.getByText('Knowledge Base Q&A')).toBeInTheDocument();
  });

  it('FTC-SEL-02: DocumentSelector triggers selection callback on tag click', () => {
    const handleSelect = vi.fn();
    render(
      <DocumentSelector
        activeDocumentId="all"
        onSelectDocument={handleSelect}
      />
    );

    const tagBtn = screen.getByRole('button', { name: /IT Security/i });
    fireEvent.click(tagBtn);
    expect(handleSelect).toHaveBeenCalledWith('it-security');
  });

  it('FTC-CIT-01: CitationBadge renders section badge and triggers click', () => {
    const handleClick = vi.fn();
    render(<CitationBadge sectionId="3.2" onCitationClick={handleClick} />);

    const badge = screen.getByRole('button', { name: /Section 3.2/i });
    expect(badge).toBeInTheDocument();
    fireEvent.click(badge);
    expect(handleClick).toHaveBeenCalledWith('3.2', undefined);
  });

  it('FTC-QUICK-02: QuickQuestions renders pills and triggers click', () => {
    const handleSelectQuestion = vi.fn();
    render(
      <QuickQuestions
        documentId="handbook"
        onSelectQuestion={handleSelectQuestion}
      />
    );

    const questionButton = screen.getByText('How many days of annual leave do I get?');
    expect(questionButton).toBeInTheDocument();
    fireEvent.click(questionButton);
    expect(handleSelectQuestion).toHaveBeenCalledWith(
      'How many days of annual leave do I get?'
    );
  });

  it('FTC-RAG-01: RAGPanel toggles telemetry drawer expand and collapse', () => {
    render(
      <RAGPanel
        query="annual leave"
        retrievedChunks={[
          { chunkId: 'chunk-1', sectionId: '3.1', relevanceScore: 0.94, textSnippet: 'Test snippet text' },
        ]}
        citedSections={['3.1']}
      />
    );

    const toggleBtn = screen.getByRole('button', { name: /Inspect RAG Retrieval & Transparency/i });
    expect(screen.queryByText(/Retrieved Chunks Telemetry/i)).not.toBeInTheDocument();

    fireEvent.click(toggleBtn);
    expect(screen.getByText(/Hybrid Retrieval Telemetry/i)).toBeInTheDocument();
  });

  it('FTC-RAG-02: RAGPanel renders hybrid telemetry source badges and RRF scores', () => {
    render(
      <RAGPanel
        query="what is this document about?"
        retrievedChunks={[
          { chunkId: 'chunk-1', sectionId: '1.1', source: 'hybrid', rrfScore: 0.0328, textSnippet: 'Overview text' },
          { chunkId: 'chunk-2', sectionId: '1.2', source: 'vector', rrfScore: 0.0163, textSnippet: 'Vector text' },
        ]}
        citedSections={['1.1']}
      />
    );

    const toggleBtn = screen.getByRole('button', { name: /Inspect RAG Retrieval & Transparency/i });
    fireEvent.click(toggleBtn);

    expect(screen.getByText('Hybrid Match')).toBeInTheDocument();
    expect(screen.getByText('Vector Search')).toBeInTheDocument();
    expect(screen.getByText('RRF: 0.0328')).toBeInTheDocument();
  });
});
