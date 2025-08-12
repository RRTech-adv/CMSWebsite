import React, { useState, useCallback } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  Connection,
  Edge,
} from "reactflow";
import "reactflow/dist/style.css";
import { Button } from "@/components/ui/button";
import { usePages } from "@/hooks/use-pages";
import FlowNode from "@/components/flow/flow-node";
import { ZoomIn, ZoomOut, Save } from "lucide-react";

const nodeTypes = {
  pageNode: FlowNode,
};

export default function FlowEditor() {
  const { data: pages } = usePages();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // Generate nodes from pages data
  React.useEffect(() => {
    if (pages) {
      const generatedNodes = pages.map((page, index) => ({
        id: page.id,
        type: 'pageNode',
        position: { 
          x: 100 + (index % 3) * 350, 
          y: 100 + Math.floor(index / 3) * 250 
        },
        data: { page },
      }));
      setNodes(generatedNodes);
    }
  }, [pages, setNodes]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  return (
    <>
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 font-inter">Page Flow Editor</h1>
            <p className="text-slate-500 mt-1">Visual page connections and navigation flow</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm">
              <ZoomOut className="mr-2 h-4 w-4" />
              Zoom Out
            </Button>
            <Button variant="outline" size="sm">
              <ZoomIn className="mr-2 h-4 w-4" />
              Zoom In
            </Button>
            <Button>
              <Save className="mr-2 h-4 w-4" />
              Save Flow
            </Button>
          </div>
        </div>
      </header>

      {/* Flow Canvas */}
      <div className="flex-1 bg-slate-100">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          className="bg-slate-100"
        >
          <Background color="#64748b" gap={20} />
          <Controls />
          <MiniMap />
        </ReactFlow>
      </div>
    </>
  );
}
